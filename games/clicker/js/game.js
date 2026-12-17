
import { upgrades, allAnimals } from "./data.js";

//   1. GAME SETTINGS

const SAVE_KEY = "clickerGameSave";
const BASE_CLICK_POWER = 1;
const BASE_ANIMAL_CHANCE = 0.01;
const ANIMAL_TRACKER_INTERVAL = 5000;

let animalTrackerNextAttempt = null;


//   2. GAME STATE

export const state = {
    currency: 0,
    totalClicks: 0,
    clicksSinceLastAnimal: 0,
    ownedAnimals: [],

    clickPowerLevel: 0,
    autoClickLevel: 0,
    animalLuckLevel: 0,
    rareLuckLevel: 0,
    animalCatcherLevel: 0,
    animalBonusBoostLevel: 0,
    doubleDiscoveryLevel: 0,
    variantResearchLevel: 0
};


//   3. EVENT CALLBACKS

let onAnimalDiscovered = () => {};

export function setAnimalDiscoveredCallback(callback) {
    onAnimalDiscovered = callback;
}


//   4. NUMBER FORMATTING

export function formatNumber(number) {
    if (number >= 1e12) {
        return (number / 1e12).toFixed(2) + "T";
    }

    if (number >= 1e9) {
        return (number / 1e9).toFixed(2) + "B";
    }

    if (number >= 1e6) {
        return (number / 1e6).toFixed(2) + "M";
    }

    if (number >= 1000) {
        return number.toLocaleString("en-US", {
            maximumFractionDigits: 1
        });
    }

    return Number(number.toFixed(3)).toString();
}


//   5. ANIMAL BONUSES

export function getOwnedBonuses() {
    const bonuses = {
        cps: 0,
        cpsPct: 0,
        clickPct: 0,
        clickFlat: 0,
        animalPct: 0,
        rarePct: 0,
        epicPct: 0,
        mythicalPct: 0
    };

    for (const animalId of state.ownedAnimals) {
        const animal = allAnimals.find(
            item => item.id === animalId
        );

        if (!animal || !animal.bonuses) continue;

        for (const bonus in animal.bonuses) {
            if (bonus in bonuses) {
                bonuses[bonus] += animal.bonuses[bonus];
            }
        }
    }

    if (state.animalBonusBoostLevel > 0) {
        for (const bonus in bonuses) {
            if (bonus === "animalPct") continue;
            if (bonus.endsWith("Pct")) {
                bonuses[bonus] = Math.round(
                    bonuses[bonus] * 1.5 * 10000
                ) / 10000;
            } else {
                bonuses[bonus] = Math.round(
                    bonuses[bonus] * 1.5
                );
            }
        }
    }

    return bonuses;
}


//   6. ANIMAL DISCOVERY CHANCES

export function getAnimalChance() {
    const bonuses = getOwnedBonuses();

    return Math.min(
        BASE_ANIMAL_CHANCE +
        state.animalLuckLevel * 0.0025 +
        bonuses.animalPct,
        0.5
    );
}


export function getDropChances() {
    const bonuses = getOwnedBonuses();

    const rareBonus = bonuses.rarePct * 100;
    const epicBonus = bonuses.epicPct * 100;
    const mythicalBonus = bonuses.mythicalPct * 100;

    const rareUpgradeBonus = state.rareLuckLevel;

    const chances = {
        common:
            70 -
            rareBonus -
            epicBonus -
            mythicalBonus -
            rareUpgradeBonus * 2,

        rare: 20 + rareBonus,

        epic: 8 + epicBonus + rareUpgradeBonus,

        mythical: 2 + mythicalBonus + rareUpgradeBonus
    };

    chances.common = Math.max(0, chances.common);

    const total = Object.values(chances).reduce(
        (sum, chance) => sum + chance,
        0
    );

    for (const rarity in chances) {
        chances[rarity] /= total;
    }

    return chances;
}


//   7. CALCULATE GAME VALUES

export function getClickValue() {
    const bonuses = getOwnedBonuses();

    return Math.round(
        (BASE_CLICK_POWER +
            state.clickPowerLevel +
            bonuses.clickFlat) *
        (1 + bonuses.clickPct)
    );
}


export function getCurrencyPerSecond() {
    const bonuses = getOwnedBonuses();

    const baseIncome =
        state.autoClickLevel + bonuses.cps;

    return Math.round(
        baseIncome * (1 + bonuses.cpsPct)
    );
}


//   8. CURRENCY

function addCurrency(amount) {
    state.currency += amount;
    saveGame();
}


//   9. MANUAL CLICK

export function manualClick() {
    const value = getClickValue();

    state.totalClicks++;
    state.clicksSinceLastAnimal++;

    addCurrency(value);
    tryUnlockAnimal(true);

    return value;
}


//   10. ANIMAL DISCOVERY

function getAvailableAnimals() {
    return allAnimals.filter(animal => {
        if (state.ownedAnimals.includes(animal.id)) {
            return false;
        }
        if (!animal.baseAnimalId) {
            return true;
        }
        if (state.variantResearchLevel < 1) {
            return false;
        }

        return state.ownedAnimals.includes(animal.baseAnimalId);
    });
}


function selectAnimalForDiscovery(availableAnimals) {
    if (availableAnimals.length === 0) return null;

    const chances = getDropChances();
    const roll = Math.random();

    let cumulativeChance = 0;
    let selectedRarity = "common";

    for (const [rarity, chance] of Object.entries(chances)) {
        cumulativeChance += chance;

        if (roll < cumulativeChance) {
            selectedRarity = rarity;
            break;
        }
    }

    const matchingAnimals = availableAnimals.filter(
        animal => animal.rarity === selectedRarity
    );

    const candidates = matchingAnimals.length > 0
        ? matchingAnimals
        : availableAnimals;

    return candidates[
        Math.floor(Math.random() * candidates.length)
    ];
}


function tryUnlockAnimal(isManualClick = false) {
    const availableAnimals = getAvailableAnimals();

    if (availableAnimals.length === 0) return;

    const guaranteedFirstAnimal = isManualClick && state.ownedAnimals.length === 0 && state.totalClicks >= 25;

    const pityActive = isManualClick && state.clicksSinceLastAnimal >= 81;

    if (guaranteedFirstAnimal) {
    } else if (pityActive) {
        if (Math.random() >= 0.25) return;
    } else {
        if (Math.random() >= getAnimalChance()) return;
    }

    const animal = selectAnimalForDiscovery(availableAnimals);

    if (!animal) return;

    const discoveredAnimals = [animal];

    state.ownedAnimals.push(animal.id);

    state.clicksSinceLastAnimal = 0;

    if (
        state.doubleDiscoveryLevel > 0 &&
        Math.random() < 0.05
    ) {
        const remainingAnimals = getAvailableAnimals();

        if (remainingAnimals.length > 0) {
            const secondAnimal =
                selectAnimalForDiscovery(remainingAnimals);

            if (secondAnimal) {
                state.ownedAnimals.push(secondAnimal.id);
                discoveredAnimals.push(secondAnimal);
            }
        }
    }

    saveGame();

    discoveredAnimals.forEach(discoveredAnimal => {
        onAnimalDiscovered(discoveredAnimal);
    });
}


//   11. UPGRADE SYSTEM

export function getUpgradeCost(upgrade) {
    return Math.floor(
        upgrade.baseCost *
        Math.pow(upgrade.multiplier, upgrade.level)
    );
}


export function buyUpgrade(upgradeId) {
    const upgrade = upgrades.find(
        item => item.id === upgradeId
    );

    if (!upgrade) return false;

    if (
        upgrade.maxLevel !== undefined &&
        upgrade.level >= upgrade.maxLevel
    ) {
        return false;
    }

    const cost = getUpgradeCost(upgrade);

    if (state.currency < cost) return false;

    state.currency -= cost;
    upgrade.level++;

    switch (upgrade.effect) {
        case "auto":
            state.autoClickLevel++;
            break;

        case "click":
            state.clickPowerLevel++;
            break;

        case "animal":
            state.animalLuckLevel++;
            break;

        case "rare":
            state.rareLuckLevel++;
            break;

        case "catch":
            state.animalCatcherLevel++;

            // Start the countdown when buying the first level.
            if (animalTrackerNextAttempt === null) {
                animalTrackerNextAttempt =
                    Date.now() + ANIMAL_TRACKER_INTERVAL;
            }
            break;

        case "animalBoost":
            state.animalBonusBoostLevel++;
            break;

        case "doubleDiscovery":
            state.doubleDiscoveryLevel++;
            break;

        case "variants":
            state.variantResearchLevel++;
            break;
    }

    saveGame();

    return true;
}


//   12. AUTOMATIC INCOME

export function automaticIncome() {
    const income = getCurrencyPerSecond();

    if (income > 0) {
        addCurrency(income);
    }
}


//   13. ANIMAL TRACKER

export function getAnimalTrackerProgress() {
    if (state.animalCatcherLevel <= 0) {
        return {
            remainingSeconds: 0,
            progress: 0
        };
    }

    if (animalTrackerNextAttempt === null) {
        animalTrackerNextAttempt =
            Date.now() + ANIMAL_TRACKER_INTERVAL;
    }

    const remaining = Math.max(
        0,
        animalTrackerNextAttempt - Date.now()
    );

    return {
        remainingSeconds: Math.ceil(remaining / 1000),
        progress: 1 - remaining / ANIMAL_TRACKER_INTERVAL
    };
}


export function automaticAnimalCatching() {
    const attempts = state.animalCatcherLevel;

    if (attempts <= 0) {
        animalTrackerNextAttempt = null;
        return;
    }

    if (animalTrackerNextAttempt === null) {
        animalTrackerNextAttempt =
            Date.now() + ANIMAL_TRACKER_INTERVAL;

        return;
    }

    if (Date.now() < animalTrackerNextAttempt) {
        return;
    }

    for (let i = 0; i < attempts; i++) {
        tryUnlockAnimal();
    }

    animalTrackerNextAttempt =
        Date.now() + ANIMAL_TRACKER_INTERVAL;
}


//   14. SAVE GAME

export function saveGame() {
    const saveData = {
        currency: state.currency,
        totalClicks: state.totalClicks,
        ownedAnimals: state.ownedAnimals,

        clickPowerLevel: state.clickPowerLevel,
        autoClickLevel: state.autoClickLevel,
        animalLuckLevel: state.animalLuckLevel,
        rareLuckLevel: state.rareLuckLevel,
        animalCatcherLevel: state.animalCatcherLevel,
        animalBonusBoostLevel: state.animalBonusBoostLevel,
        doubleDiscoveryLevel: state.doubleDiscoveryLevel,
        variantResearchLevel: state.variantResearchLevel,

        upgradeLevels: upgrades.map(upgrade => ({
            id: upgrade.id,
            level: upgrade.level
        }))
    };

    localStorage.setItem(
        SAVE_KEY,
        JSON.stringify(saveData)
    );
}


//   15. LOAD GAME

export function loadGame() {
    const savedData = localStorage.getItem(SAVE_KEY);

    if (!savedData) return;

    try {
        const data = JSON.parse(savedData);

        state.currency = Math.max(
            0,
            Number(data.currency) || 0
        );

        state.totalClicks = Math.max(
            0,
            Number(data.totalClicks) || 0
        );

        state.ownedAnimals = Array.isArray(data.ownedAnimals)
            ? [...new Set(data.ownedAnimals)].filter(id =>
                allAnimals.some(animal => animal.id === id)
            )
            : [];

        state.clickPowerLevel = Math.max(
            0, Number(data.clickPowerLevel) || 0
        );

        state.autoClickLevel = Math.max(
            0, Number(data.autoClickLevel) || 0
        );

        state.animalLuckLevel = Math.max(
            0, Number(data.animalLuckLevel) || 0
        );

        state.rareLuckLevel = Math.max(
            0, Number(data.rareLuckLevel) || 0
        );

        state.animalCatcherLevel = Math.max(
            0, Number(data.animalCatcherLevel) || 0
        );

        state.animalBonusBoostLevel = Math.max(
            0, Number(data.animalBonusBoostLevel) || 0
        );

        state.doubleDiscoveryLevel = Math.max(
            0, Number(data.doubleDiscoveryLevel) || 0
        );

        state.variantResearchLevel = Math.max(
            0, Number(data.variantResearchLevel) || 0
        );

        if (Array.isArray(data.upgradeLevels)) {
            data.upgradeLevels.forEach(savedUpgrade => {
                const upgrade = upgrades.find(
                    item => item.id === savedUpgrade.id
                );

                if (upgrade) {
                    upgrade.level = Math.max(
                        0,
                        Math.min(
                            upgrade.maxLevel ?? Infinity,
                            Number(savedUpgrade.level) || 0
                        )
                    );
                }
            });
        }

        animalTrackerNextAttempt =
            state.animalCatcherLevel > 0
                ? Date.now() + ANIMAL_TRACKER_INTERVAL
                : null;

    } catch (error) {
        console.error(
            "Could not load clicker save:",
            error
        );
    }
}


//   16. RESET GAME

export function resetGame() {
    state.currency = 0;
    state.totalClicks = 0;
    state.clicksSinceLastAnimal = 0;
    state.ownedAnimals = [];

    state.clickPowerLevel = 0;
    state.autoClickLevel = 0;
    state.animalLuckLevel = 0;
    state.rareLuckLevel = 0;
    state.animalCatcherLevel = 0;
    state.animalBonusBoostLevel = 0;
    state.doubleDiscoveryLevel = 0;
    state.variantResearchLevel = 0;

    animalTrackerNextAttempt = null;

    upgrades.forEach(upgrade => {
        upgrade.level = 0;
    });

    saveGame();
}
