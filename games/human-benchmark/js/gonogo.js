// Test 4: Go / No-Go
// Ein Kreis erscheint: gruen -> schnell klicken, rot -> NICHT klicken.
// Ergebnis: durchschnittliche Reaktionszeit + 100 ms Strafe pro Fehler.

(function () {
    var ROUNDS = 20;
    var GREEN_CHANCE = 0.7;   // 70 % gruene Kreise
    var WINDOW = 800;         // so lange (ms) ist der Kreis zu sehen
    var PENALTY = 100;        // Strafe pro Fehler in ms

    var round = 0;
    var times = [];
    var mistakes = 0;
    var state = "";      // "idle", "pause", "green", "red"
    var timer = null;
    var startTime = 0;
    var box, circle, info;

    function start(area) {
        clearTimeout(timer);
        round = 0;
        times = [];
        mistakes = 0;
        area.innerHTML =
            '<div class="game-info">Round <b id="gng-round">0</b> / ' + ROUNDS +
            ' · Mistakes <b id="gng-mistakes">0</b></div>' +
            '<div class="gng-box"><div class="gng-circle"></div>' +
            '<p class="gng-text">Green = click, Red = don\'t click.<br>Click to start.</p></div>';
        box = area.querySelector(".gng-box");
        circle = area.querySelector(".gng-circle");
        info = area.querySelector(".gng-text");
        box.onpointerdown = onPress;
        state = "idle";
    }

    function updateInfo() {
        document.getElementById("gng-round").textContent = round;
        document.getElementById("gng-mistakes").textContent = mistakes;
    }

    // kurze Pause, dann kommt der naechste Kreis
    function nextRound() {
        if (round == ROUNDS) {
            endGame();
            return;
        }
        state = "pause";
        circle.className = "gng-circle";
        timer = setTimeout(showCircle, 700 + Math.random() * 1300);
    }

    function showCircle() {
        round++;
        updateInfo();
        info.textContent = "";
        state = Math.random() < GREEN_CHANCE ? "green" : "red";
        circle.className = "gng-circle " + state;
        startTime = performance.now();
        // Zeit abgelaufen, ohne Klick
        timer = setTimeout(function () {
            if (state == "green") feedback("Too slow!", false);
            else feedback("Good, you waited.", true);
        }, WINDOW);
    }

    function feedback(text, good) {
        if (!good) mistakes++;
        updateInfo();
        info.textContent = text;
        info.className = "gng-text " + (good ? "good" : "bad");
        nextRound();
    }

    function onPress() {
        if (state == "idle") {
            info.textContent = "";
            nextRound();
        } else if (state == "green") {
            clearTimeout(timer);
            times.push(performance.now() - startTime);
            feedback(Math.round(times[times.length - 1]) + " ms", true);
        } else if (state == "red") {
            clearTimeout(timer);
            feedback("Don't click on red!", false);
        }
        // in der Pause zaehlen Klicks nicht
    }

    function endGame() {
        state = "";
        var sum = times.reduce(function (a, b) { return a + b; }, 0);
        var average = times.length > 0 ? sum / times.length : WINDOW;
        var score = average + mistakes * PENALTY;
        finishTest(score, "Average reaction " + Math.round(average) + " ms · " +
                   mistakes + (mistakes == 1 ? " mistake" : " mistakes") + " (+" + PENALTY + " ms each)");
    }

    registerTest({
        id: "gonogo",
        name: "Go / No-Go",
        icon: "🚦",
        description: "Click on green, but never on red.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: function () { clearTimeout(timer); }
    });
})();
