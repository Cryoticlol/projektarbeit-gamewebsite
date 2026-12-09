
import { upgrades, allAnimals } from "./data.js";

import {
    state,
    formatNumber,
    getClickValue,
    getCurrencyPerSecond,
    getUpgradeCost,
    manualClick,
    buyUpgrade,
    automaticIncome,
    automaticAnimalCatching,
    getAnimalTrackerProgress,
    loadGame,
    setAnimalDiscoveredCallback,
    getDropChances,
    getAnimalChance,
    resetGame
} from "./game.js";


//   1. HTML ELEMENTS


const currencyDisplay = document.getElementById("currency");
const clickPowerDisplay = document.getElementById("click-power");
const cpsDisplay = document.getElementById("clicks-per-second");

const clickButton = document.getElementById("main-click-button");

const upgradeList = document.getElementById("upgrade-list");
const upgradeNavCount = document.getElementById("upgrade-nav-count");

const animalCollection = document.getElementById("animal-collection");
const collectionCount = document.getElementById("collection-count");
const collectionNavCount = document.getElementById("collection-nav-count");
const regularCollectionButton = document.getElementById("regular-collection-button");
const variantCollectionButton = document.getElementById("variant-collection-button");
let collectionView = "regular";

const popup = document.getElementById("animal-popup");
const popupImage = document.getElementById("popup-animal-image");
const popupName = document.getElementById("popup-animal-name");
const popupRarity = document.getElementById("popup-animal-rarity");
const popupDescription = document.getElementById("popup-animal-description");
const popupBonus = document.getElementById("popup-animal-bonus");

const animalTrackerStat = document.getElementById("animal-tracker-stat");
const trackerCircle = document.getElementById("tracker-circle");
const trackerCountdown = document.getElementById("tracker-countdown");

const resetButton = document.getElementById("reset-game-button");


//   2. RESET BUTTON

resetButton.addEventListener("click", () => {
    const confirmed = confirm(
        "Are you sure you want to reset your game? All progress will be lost."
    );

    if (!confirmed) return;

    resetGame();

    discoveryQueue.length = 0;
    popupIsOpen = false;
    popupCanClose = false;

    clearTimeout(popupCloseTimer);

    popup.hidden = true;

    renderCollection();
    updateInterface();
    updateAnimalTrackerDisplay();
});


//   3. MAIN INTERFACE

function formatChance(chance) {
    const percentage = Math.round(chance * 200) / 2;

    return percentage.toFixed(1).replace(/\.0$/, "") + "%";
}


function updateInterface() {
    currencyDisplay.textContent = formatNumber(
        Math.floor(state.currency)
    );

    clickPowerDisplay.textContent =
        formatNumber(getClickValue());

    cpsDisplay.textContent =
        formatNumber(getCurrencyPerSecond());

    const dropChances = getDropChances();

    document.getElementById("animal-chance").textContent =
        formatChance(getAnimalChance());

    document.getElementById("common-chance").textContent =
        formatChance(dropChances.common);

    document.getElementById("rare-chance").textContent =
        formatChance(dropChances.rare);

    document.getElementById("epic-chance").textContent =
        formatChance(dropChances.epic);

    document.getElementById("mythical-chance").textContent =
        formatChance(dropChances.mythical);

    renderUpgrades();
    updateCollectionCounts();
}


//   4. ANIMAL TRACKER DISPLAY

function updateAnimalTrackerDisplay() {
    const isUnlocked = state.animalCatcherLevel > 0;
    const trackerLabel = document.getElementById("tracker-label");

    animalTrackerStat.hidden = false;

    if (!isUnlocked) {
        trackerCountdown.textContent = "—";
        trackerLabel.textContent = "Inactive";

        trackerCircle.style.setProperty(
            "--tracker-progress",
            "0deg"
        );

        animalTrackerStat.classList.add("tracker-inactive");

        return;
    }

    const tracker = getAnimalTrackerProgress();

    trackerCountdown.textContent = tracker.remainingSeconds;
    trackerLabel.textContent = "Next attempt";

    trackerCircle.style.setProperty(
        "--tracker-progress",
        `${tracker.progress * 360}deg`
    );

    animalTrackerStat.classList.remove("tracker-inactive");
}


//   5. SCREEN NAVIGATION

const navigationButtons = document.querySelectorAll(".nav-button");
const gameScreens = document.querySelectorAll(".game-screen");

navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        const targetScreen = button.dataset.screen;

        navigationButtons.forEach(item => {
            item.classList.remove("active");
        });

        gameScreens.forEach(screen => {
            screen.classList.remove("active");
        });

        button.classList.add("active");

        document.getElementById(targetScreen).classList.add("active");
    });
});


//   6. MANUAL CLICKING

clickButton.addEventListener("click", event => {
    const value = manualClick();

    createFloatingNumber(
        value,
        event.clientX,
        event.clientY
    );

    clickButton.classList.remove("clicked");

    void clickButton.offsetWidth;

    clickButton.classList.add("clicked");

    updateInterface();
});


function createFloatingNumber(value, x, y) {
    const number = document.createElement("div");

    number.className = "floating-currency";
    number.textContent = "+" + formatNumber(value);

    const horizontalOffset =
        (Math.random() - 0.5) * 100;

    number.style.left = `${x}px`;
    number.style.top = `${y}px`;

    number.style.setProperty(
        "--float-x",
        `${horizontalOffset}px`
    );

    document.body.appendChild(number);

    number.addEventListener("animationend", () => {
        number.remove();
    });
}


//   7. UPGRADE SHOP

function renderUpgrades() {
    upgradeList.innerHTML = "";

    upgrades.forEach(upgrade => {
        const cost = getUpgradeCost(upgrade);

        const card = document.createElement("div");
        card.className = "upgrade-card";

        const info = document.createElement("div");
        info.className = "upgrade-info";

        const name = document.createElement("strong");
        name.textContent = upgrade.name;

        const description = document.createElement("span");
        description.textContent = upgrade.description;

        const level = document.createElement("small");
        level.textContent = "Level: " + upgrade.level;

        info.append(name, description, level);

        const button = document.createElement("button");
        button.className = "upgrade-button";

        const isMaxed =
            upgrade.maxLevel !== undefined &&
            upgrade.level >= upgrade.maxLevel;

        button.textContent = isMaxed
            ? "MAX LEVEL"
            : "Buy: " + formatNumber(cost);

        button.disabled =
            isMaxed || state.currency < cost;

        button.addEventListener("click", () => {
            if (buyUpgrade(upgrade.id)) {
                updateInterface();
                updateAnimalTrackerDisplay();
            }
        });

        card.append(info, button);

        upgradeList.appendChild(card);
    });

    upgradeNavCount.textContent = upgrades.length;
}


//   8. ANIMAL COLLECTION

function renderCollection() {
    animalCollection.innerHTML = "";

    const displayedAnimals = allAnimals.filter(animal => {
        if (collectionView === "regular") {
            return !animal.baseAnimalId;
        }

        return Boolean(animal.baseAnimalId);
    });

    displayedAnimals.forEach(animal => {
        const isOwned = state.ownedAnimals.includes(animal.id);

        const card = document.createElement("div");
        card.className = "animal-card";

        if (!isOwned) {
            card.classList.add("locked");
        }

        const image = document.createElement("img");
        image.className = "animal-image";

        if (isOwned) {
            image.src = animal.image;
        } else if (animal.baseAnimalId) {
            image.src = "../../img/clicker/hidenV.png";
        } else {
            image.src = "../../img/clicker/hiden.png";
        }

        image.alt = isOwned ? animal.name : "Undiscovered animal";

        const name = document.createElement("h3");
        name.textContent = isOwned ? animal.name : "???";

        const rarity = document.createElement("span");
        rarity.className = "animal-rarity rarity-" + animal.rarity;
        rarity.textContent = animal.rarity;

        const description = document.createElement("p");
        description.textContent = isOwned
            ? animal.description
            : "Discover this animal to reveal its information.";

        const bonus = document.createElement("p");
        bonus.className = "animal-bonus";
        bonus.textContent = isOwned
            ? animal.bonusText
            : "Hidden bonus";

        card.append(image, name, rarity, description, bonus);

        if (isOwned) {
            card.style.cursor = "pointer";

            card.addEventListener("click", () => {
                if (popupIsOpen) return;

                showAnimalPopup(animal, false);
            });
        }

        animalCollection.appendChild(card);
    });

    updateCollectionCounts();
}

regularCollectionButton.addEventListener("click", () => {
    collectionView = "regular";

    regularCollectionButton.classList.add("active");
    variantCollectionButton.classList.remove("active");

    renderCollection();
});


variantCollectionButton.addEventListener("click", () => {
    collectionView = "variants";

    variantCollectionButton.classList.add("active");
    regularCollectionButton.classList.remove("active");

    renderCollection();
});


function updateCollectionCounts() {
    const owned = state.ownedAnimals.length;
    const total = allAnimals.length;

    collectionCount.textContent =
        owned + " / " + total;

    collectionNavCount.textContent =
        owned + "/" + total;
}


//   9. ANIMAL DISCOVERY POPUP

const discoveryQueue = [];

let popupIsOpen = false;
let popupCanClose = false;
let popupCloseTimer = null;


function queueAnimalPopup(animal) {
    discoveryQueue.push(animal);

    if (!popupIsOpen) {
        showNextAnimalPopup();
    }
}


function showAnimalPopup(animal, isNewDiscovery = false) {
    popupIsOpen = true;

    popupImage.src = animal.image;
    popupName.textContent = animal.name;
    popupRarity.textContent = animal.rarity;
    popupDescription.textContent = animal.description;
    popupBonus.textContent = animal.bonusText;

    const subtitle = popup.querySelector(".popup-subtitle");
    const discoveryTitle = popup.querySelector(".popup-discovery-title");

    subtitle.hidden = !isNewDiscovery;
    discoveryTitle.hidden = !isNewDiscovery;

    if (isNewDiscovery) {
        discoveryTitle.textContent = animal.baseAnimalId
            ? "You discovered a new variant!"
            : "You discovered a new animal!";
    }

    popup.hidden = false;

    popupRarity.className =
        `animal-rarity rarity-${animal.rarity}`;
}


function showNextAnimalPopup() {
    if (discoveryQueue.length === 0) {
        popupIsOpen = false;
        popupCanClose = false;
        popup.hidden = true;
        return;
    }

    const animal = discoveryQueue.shift();

    popupCanClose = false;

    clearTimeout(popupCloseTimer);

    showAnimalPopup(animal, true);

    popupCloseTimer = setTimeout(() => {
        popupCanClose = true;
    }, 1000);

    renderCollection();
    updateInterface();
}


function closeAnimalPopup() {
    if (!popupCanClose) return;

    popupCanClose = false;

    popup.hidden = true;
    popupIsOpen = false;

    clearTimeout(popupCloseTimer);

    showNextAnimalPopup();
}


document.getElementById("close-popup-button")
    .addEventListener("click", closeAnimalPopup);


document.getElementById("confirm-popup-button")
    .addEventListener("click", closeAnimalPopup);


popup.addEventListener("click", event => {
    if (event.target === popup) {
        closeAnimalPopup();
    }
});


//   10. CONNECT GAME TO POPUP

setAnimalDiscoveredCallback(animal => {
    queueAnimalPopup(animal);
});


//   11. AUTOMATIC INCOME

setInterval(() => {
    automaticIncome();
    updateInterface();
}, 1000);


setInterval(() => {
    automaticAnimalCatching();
    updateAnimalTrackerDisplay();
}, 100);


//   12. START GAME

loadGame();

renderCollection();
updateInterface();
updateAnimalTrackerDisplay();
