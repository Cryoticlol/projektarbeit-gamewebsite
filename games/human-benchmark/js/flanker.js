// Test 17: Flanker-Test (aus der Psychologie, Eriksen 1974)
// Fuenf Pfeile, z.B.  ← ← → ← ←  . Es zaehlt nur der MITTLERE Pfeil.
// Antwort mit den Pfeiltasten oder den Knoepfen. 20 Runden.
// Ergebnis: durchschnittliche Zeit + 500 ms Strafe pro Fehler.

(function () {
    var ROUNDS = 20;
    var PENALTY = 500;

    var round = 0, mistakes = 0;
    var times = [];          // alle Antwortzeiten
    var sameTimes = [];      // Runden, in denen alle Pfeile gleich zeigen
    var mixedTimes = [];     // Runden mit verwirrenden aeusseren Pfeilen
    var correct = "";        // "left" oder "right"
    var congruent = true;
    var active = false;
    var startTime = 0;
    var timer = null;
    var arrowsText, infoText;

    function start(area) {
        stop();
        round = 0; mistakes = 0;
        times = []; sameTimes = []; mixedTimes = [];
        area.innerHTML =
            '<div class="game-info">Round <b id="flanker-round">1</b> / ' + ROUNDS +
            ' · Mistakes <b id="flanker-mistakes">0</b></div>' +
            '<div class="stroop-box"><div class="flanker-arrows"></div></div>' +
            '<div class="answer-buttons">' +
                '<button class="answer-button" id="flanker-left">← Left</button>' +
                '<button class="answer-button" id="flanker-right">Right →</button>' +
            '</div>' +
            '<p class="hint" id="flanker-info">Which way does the <b>middle</b> arrow point? ' +
            'Use the arrow keys or the buttons.</p>';
        arrowsText = area.querySelector(".flanker-arrows");
        infoText = document.getElementById("flanker-info");
        document.getElementById("flanker-left").onclick = function () { answer("left"); };
        document.getElementById("flanker-right").onclick = function () { answer("right"); };
        document.addEventListener("keydown", onKey);
        timer = setTimeout(nextRound, 800);
    }

    function onKey(event) {
        if (event.key == "ArrowLeft")  { event.preventDefault(); answer("left"); }
        if (event.key == "ArrowRight") { event.preventDefault(); answer("right"); }
    }

    function nextRound() {
        round++;
        document.getElementById("flanker-round").textContent = round;
        correct = Math.random() < 0.5 ? "left" : "right";
        congruent = Math.random() < 0.5;
        var middle = correct == "left" ? "←" : "→";
        var other = correct == "left" ? "→" : "←";
        var outer = congruent ? middle : other;
        arrowsText.textContent = outer + " " + outer + " " + middle + " " + outer + " " + outer;
        active = true;
        startTime = performance.now();
    }

    function answer(direction) {
        if (!active) return;
        active = false;
        var time = performance.now() - startTime;
        times.push(time);
        if (congruent) sameTimes.push(time); else mixedTimes.push(time);

        if (direction == correct) {
            infoText.textContent = "Correct!";
            infoText.className = "hint good";
        } else {
            mistakes++;
            document.getElementById("flanker-mistakes").textContent = mistakes;
            infoText.textContent = "Wrong! Look at the middle arrow only.";
            infoText.className = "hint bad";
        }
        arrowsText.textContent = "";

        if (round == ROUNDS) {
            document.removeEventListener("keydown", onKey);
            timer = setTimeout(function () {
                finishTest(average(times) + mistakes * PENALTY,
                    "Same direction: " + Math.round(average(sameTimes)) + " ms · " +
                    "Mixed directions: " + Math.round(average(mixedTimes)) + " ms · " +
                    mistakes + (mistakes == 1 ? " mistake" : " mistakes") + " (+" + PENALTY + " ms each)");
            }, 400);
        } else {
            timer = setTimeout(nextRound, 300);
        }
    }

    function stop() {
        clearTimeout(timer);
        document.removeEventListener("keydown", onKey);
    }

    registerTest({
        id: "flanker",
        name: "Flanker Test",
        icon: "↔️",
        description: "Which way does the middle arrow point?",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: stop
    });
})();
