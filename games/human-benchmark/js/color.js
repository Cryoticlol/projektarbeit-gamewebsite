// Test 2: Farbunterschied
// Ein Feld hat eine leicht andere Farbe. Mit jedem Level gibt es mehr Felder
// und der Unterschied wird kleiner. 3 Leben, jeder Fehlklick kostet eins.

(function () {
    var LIVES = 3;
    var level = 1;
    var lives = LIVES;
    var oddIndex = 0;   // Position des anderen Feldes
    var timer = null;
    var grid, levelText, livesText;

    function start(area) {
        clearTimeout(timer);
        level = 1;
        lives = LIVES;
        area.innerHTML =
            '<div class="color-info">Level <b id="color-level"></b>' +
            '<span id="color-lives"></span></div>' +
            '<div class="color-grid"></div>' +
            '<p class="hint">Click the tile with the different color.</p>';
        grid = area.querySelector(".color-grid");
        levelText = document.getElementById("color-level");
        livesText = document.getElementById("color-lives");
        newRound();
    }

    // Anzahl Felder pro Reihe: 2x2, 3x3, 3x3, 4x4, ... hoechstens 8x8
    function gridSize() {
        return Math.min(2 + Math.floor(level / 2), 8);
    }

    // Helligkeitsunterschied in Prozentpunkten: am Anfang 30, wird pro Level kleiner
    function difference() {
        return Math.max(2, 30 * Math.pow(0.85, level - 1));
    }

    function newRound() {
        levelText.textContent = level;
        livesText.textContent = "❤".repeat(lives) + "♡".repeat(LIVES - lives);

        var size = gridSize();
        grid.style.gridTemplateColumns = "repeat(" + size + ", 1fr)";
        grid.innerHTML = "";

        // zufaellige Grundfarbe in HSL (Farbton, Saettigung, Helligkeit)
        var hue = Math.floor(Math.random() * 360);
        var saturation = 55 + Math.random() * 20;
        var lightness = 35 + Math.random() * 25;
        var oddLightness = lightness + difference();
        if (oddLightness > 85) oddLightness = lightness - difference();

        oddIndex = Math.floor(Math.random() * size * size);
        for (var i = 0; i < size * size; i++) {
            var tile = document.createElement("button");
            tile.className = "color-tile";
            var l = (i == oddIndex) ? oddLightness : lightness;
            tile.style.backgroundColor = "hsl(" + hue + ", " + saturation + "%, " + l + "%)";
            tile.setAttribute("data-index", i);
            tile.onclick = function () { clickTile(this); };
            grid.appendChild(tile);
        }
    }

    function clickTile(tile) {
        if (lives == 0) return;
        if (Number(tile.getAttribute("data-index")) == oddIndex) {
            level++;
            newRound();
        } else {
            lives--;
            tile.classList.add("wrong");
            tile.disabled = true;
            livesText.textContent = "❤".repeat(lives) + "♡".repeat(LIVES - lives);
            if (lives == 0) {
                // richtiges Feld kurz zeigen, dann Ergebnis
                grid.children[oddIndex].classList.add("correct");
                timer = setTimeout(function () {
                    var score = level - 1;
                    finishTest(score, "You found " + score + " odd tiles in a row.");
                }, 1200);
            }
        }
    }

    registerTest({
        id: "color",
        name: "Color Difference",
        icon: "🎨",
        description: "Find the odd color. It gets harder every level.",
        better: "higher",
        format: function (v) { return v + (v == 1 ? " point" : " points"); },
        start: start,
        stop: function () { clearTimeout(timer); }
    });
})();
