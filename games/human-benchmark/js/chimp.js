// Test 8: Chimp Test
// Zahlen erscheinen an zufaelligen Stellen. Klickt man auf die 1, werden alle anderen verdeckt.
// Dann die restlichen Zahlen in der richtigen Reihenfolge anklicken.
// Jede Runde kommt eine Zahl dazu. 3 Fehler beenden das Spiel.

(function () {
    var COLS = 8, ROWS = 5;   // moegliche Positionen im Raster
    var START_NUMBERS = 4;
    var STRIKES = 3;

    var numbers = START_NUMBERS;
    var strikes = 0;
    var next = 1;             // welche Zahl als naechstes dran ist
    var best = 0;             // groesste geschaffte Anzahl
    var timer = null;
    var grid, infoText;

    function start(area) {
        clearTimeout(timer);
        numbers = START_NUMBERS;
        strikes = 0;
        best = 0;
        area.innerHTML =
            '<div class="game-info">Numbers <b id="chimp-numbers"></b>' +
            ' · Strikes <b id="chimp-strikes"></b></div>' +
            '<div class="chimp-grid"></div>' +
            '<p class="hint" id="chimp-info">Click the numbers in order, starting with 1.</p>';
        grid = area.querySelector(".chimp-grid");
        grid.style.gridTemplateColumns = "repeat(" + COLS + ", 1fr)";
        infoText = document.getElementById("chimp-info");
        newRound();
    }

    function newRound() {
        next = 1;
        document.getElementById("chimp-numbers").textContent = numbers;
        document.getElementById("chimp-strikes").textContent = strikes + " / " + STRIKES;
        grid.innerHTML = "";
        grid.style.pointerEvents = "";

        // zufaellige, verschiedene Positionen auswaehlen
        var positions = [];
        for (var p = 0; p < COLS * ROWS; p++) positions.push(p);
        positions.sort(function () { return Math.random() - 0.5; }); // mischen
        positions = positions.slice(0, numbers);

        for (var i = 0; i < COLS * ROWS; i++) {
            var cell = document.createElement("div");
            cell.className = "chimp-cell";
            var number = positions.indexOf(i) + 1;  // 0 = keine Zahl hier
            if (number > 0) {
                var box = document.createElement("button");
                box.className = "chimp-box";
                box.textContent = number;
                box.setAttribute("data-number", number);
                box.onpointerdown = function () { clickBox(this); };
                cell.appendChild(box);
            }
            grid.appendChild(cell);
        }
    }

    function clickBox(box) {
        var number = Number(box.getAttribute("data-number"));
        if (number == next) {
            box.remove();
            if (next == 1) grid.classList.add("hidden-numbers"); // ab jetzt verdeckt
            next++;
            if (next > numbers) {
                best = numbers;
                numbers++;
                grid.classList.remove("hidden-numbers");
                infoText.textContent = "Correct! One more number.";
                newRound();
            }
        } else {
            strikes++;
            grid.classList.remove("hidden-numbers"); // Loesung kurz zeigen
            box.classList.add("wrong");
            document.getElementById("chimp-strikes").textContent = strikes + " / " + STRIKES;
            grid.style.pointerEvents = "none"; // waehrend der Pause keine Klicks
            if (strikes == STRIKES) {
                timer = setTimeout(function () {
                    finishTest(best, "You remembered " + best + " numbers.");
                }, 1200);
            } else {
                infoText.textContent = "Wrong! Try again with the same amount.";
                timer = setTimeout(function () {
                    grid.style.pointerEvents = "";
                    newRound();
                }, 1200);
            }
        }
    }

    registerTest({
        id: "chimp",
        name: "Chimp Test",
        icon: "🐒",
        description: "Click the numbers in order after they hide.",
        better: "higher",
        format: function (v) { return v + " numbers"; },
        start: start,
        stop: function () { clearTimeout(timer); }
    });
})();
