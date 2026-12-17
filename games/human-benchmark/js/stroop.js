// Test 9: Stroop Test
// Ein Farbwort steht in einer anderen Schriftfarbe, z.B. "RED" in blau.
// Man soll die SCHRIFTFARBE anklicken, nicht das Wort. Das Gehirn will aber das Wort lesen.
// Ergebnis: durchschnittliche Zeit + 500 ms Strafe pro falscher Antwort.

(function () {
    var ROUNDS = 20;
    var PENALTY = 500;
    var COLORS = [
        { name: "RED",    css: "#ff5252" },
        { name: "GREEN",  css: "#4caf50" },
        { name: "BLUE",   css: "#4fa3ff" },
        { name: "YELLOW", css: "#ffd54f" }
    ];

    var round = 0;
    var mistakes = 0;
    var times = [];
    var inkIndex = 0;       // richtige Antwort
    var startTime = 0;
    var timer = null;
    var active = false;
    var wordText, infoText;

    function start(area) {
        clearTimeout(timer);
        round = 0;
        mistakes = 0;
        times = [];
        var buttons = COLORS.map(function (c, i) {
            return '<button class="stroop-button" data-index="' + i + '">' + c.name + '</button>';
        }).join("");
        area.innerHTML =
            '<div class="game-info">Round <b id="stroop-round">1</b> / ' + ROUNDS +
            ' · Mistakes <b id="stroop-mistakes">0</b></div>' +
            '<div class="stroop-box"><div class="stroop-word"></div></div>' +
            '<div class="stroop-buttons">' + buttons + '</div>' +
            '<p class="hint" id="stroop-info">Click the color of the text, not the word!</p>';
        wordText = area.querySelector(".stroop-word");
        infoText = document.getElementById("stroop-info");
        area.querySelectorAll(".stroop-button").forEach(function (button) {
            button.onclick = function () { answer(Number(button.getAttribute("data-index"))); };
        });
        nextRound();
    }

    function nextRound() {
        round++;
        document.getElementById("stroop-round").textContent = round;
        var wordIndex = Math.floor(Math.random() * COLORS.length);
        inkIndex = Math.floor(Math.random() * COLORS.length);
        // meistens sollen Wort und Farbe verschieden sein, sonst ist es zu leicht
        if (inkIndex == wordIndex && Math.random() < 0.8) {
            inkIndex = (inkIndex + 1) % COLORS.length;
        }
        wordText.textContent = COLORS[wordIndex].name;
        wordText.style.color = COLORS[inkIndex].css;
        active = true;
        startTime = performance.now();
    }

    function answer(index) {
        if (!active) return;
        active = false;
        times.push(performance.now() - startTime);
        if (index == inkIndex) {
            infoText.textContent = "Correct!";
            infoText.className = "hint good";
        } else {
            mistakes++;
            document.getElementById("stroop-mistakes").textContent = mistakes;
            infoText.textContent = "Wrong, it was " + COLORS[inkIndex].name.toLowerCase() + ".";
            infoText.className = "hint bad";
        }

        if (round == ROUNDS) {
            var sum = times.reduce(function (a, b) { return a + b; }, 0);
            var average = sum / times.length;
            timer = setTimeout(function () {
                finishTest(average + mistakes * PENALTY, "Average answer " + Math.round(average) +
                           " ms · " + mistakes + (mistakes == 1 ? " mistake" : " mistakes") + " (+" + PENALTY + " ms each)");
            }, 400);
        } else {
            // kurze Pause, damit man das neue Wort als neu erkennt
            wordText.textContent = "";
            timer = setTimeout(nextRound, 300);
        }
    }

    registerTest({
        id: "stroop",
        name: "Stroop Test",
        icon: "🧠",
        description: "Click the ink color, not the word.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: function () { clearTimeout(timer); }
    });
})();
