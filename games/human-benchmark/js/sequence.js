// Test 7: Sequence Memory
// Felder leuchten nacheinander auf. Danach in der gleichen Reihenfolge anklicken.
// Jedes Level kommt ein Feld dazu. Ein Fehler beendet das Spiel.

(function () {
    var SIZE = 3;          // 3x3 Felder
    var sequence = [];     // Reihenfolge der Felder (Nummern 0 bis 8)
    var position = 0;      // wie viele Felder der Spieler schon richtig geklickt hat
    var playerTurn = false;
    var timers = [];
    var tiles = [];
    var levelText, infoText;

    function start(area) {
        clearAll();
        sequence = [];
        area.innerHTML =
            '<div class="game-info">Level <b id="seq-level">1</b></div>' +
            '<div class="seq-grid"></div>' +
            '<p class="hint" id="seq-info">Watch the pattern…</p>';
        var grid = area.querySelector(".seq-grid");
        levelText = document.getElementById("seq-level");
        infoText = document.getElementById("seq-info");

        tiles = [];
        for (var i = 0; i < SIZE * SIZE; i++) {
            var tile = document.createElement("button");
            tile.className = "seq-tile";
            tile.setAttribute("data-index", i);
            tile.onpointerdown = function () { clickTile(this); };
            grid.appendChild(tile);
            tiles.push(tile);
        }
        later(nextLevel, 600);
    }

    // setTimeout, das wir uns merken, damit wir es beim Verlassen abbrechen koennen
    function later(fn, ms) {
        timers.push(setTimeout(fn, ms));
    }

    function clearAll() {
        timers.forEach(clearTimeout);
        timers = [];
    }

    function flash(tile, className, duration) {
        tile.classList.add(className);
        later(function () { tile.classList.remove(className); }, duration);
    }

    function nextLevel() {
        playerTurn = false;
        position = 0;
        sequence.push(Math.floor(Math.random() * SIZE * SIZE));
        levelText.textContent = sequence.length;
        infoText.textContent = "Watch the pattern…";

        // alle Felder der Reihe nach aufleuchten lassen
        sequence.forEach(function (index, step) {
            later(function () { flash(tiles[index], "lit", 400); }, 300 + step * 600);
        });
        later(function () {
            playerTurn = true;
            infoText.textContent = "Your turn!";
        }, 300 + sequence.length * 600);
    }

    function clickTile(tile) {
        if (!playerTurn) return;
        var index = Number(tile.getAttribute("data-index"));

        if (index == sequence[position]) {
            flash(tile, "lit", 150);
            position++;
            if (position == sequence.length) {
                playerTurn = false;
                infoText.textContent = "Correct!";
                later(nextLevel, 800);
            }
        } else {
            playerTurn = false;
            flash(tile, "wrong", 600);
            infoText.textContent = "Wrong tile!";
            var score = sequence.length - 1;  // geschaffte Level
            later(function () {
                finishTest(score, "You remembered a pattern of " + score +
                           (score == 1 ? " tile." : " tiles."));
            }, 900);
        }
    }

    registerTest({
        id: "sequence",
        name: "Sequence Memory",
        icon: "🔢",
        description: "Repeat a growing pattern of flashing tiles.",
        better: "higher",
        format: function (v) { return "Level " + v; },
        start: start,
        stop: clearAll
    });
})();
