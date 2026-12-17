// Test 5: Perfect Timing
// Die Uhr startet. Nach 1 Sekunde wird sie unsichtbar.
// Ziel: genau bei 3,000 Sekunden stoppen. 5 Runden, Ergebnis = durchschnittliche Abweichung.

(function () {
    var ROUNDS = 5;
    var TARGET = 3000;   // Zielzeit in ms
    var VISIBLE = 1000;  // so lange sieht man die Uhr laufen

    var state = "";      // "idle", "running", "between"
    var startTime = 0;
    var frame = null;
    var errors = [];
    var box, clock, text;

    function start(area) {
        cancelAnimationFrame(frame);
        errors = [];
        area.innerHTML =
            '<div class="game-info">Round <b id="timing-round">1</b> / ' + ROUNDS + '</div>' +
            '<div class="timing-box">' +
                '<div class="timing-clock">0.000</div>' +
                '<div class="timing-text">Stop the clock at exactly ' + (TARGET / 1000).toFixed(3) +
                ' s.<br>It disappears after ' + VISIBLE / 1000 + ' second. Click to start.</div>' +
            '</div>';
        box = area.querySelector(".timing-box");
        clock = area.querySelector(".timing-clock");
        text = area.querySelector(".timing-text");
        box.onpointerdown = onPress;
        state = "idle";
    }

    // wird ca. 60x pro Sekunde aufgerufen und aktualisiert die Uhr
    function tick() {
        var elapsed = performance.now() - startTime;
        clock.textContent = elapsed < VISIBLE ? (elapsed / 1000).toFixed(3) : "?.???";
        frame = requestAnimationFrame(tick);
    }

    function onPress() {
        if (state == "idle" || state == "between") {
            state = "running";
            document.getElementById("timing-round").textContent = errors.length + 1;
            text.textContent = "Click again to stop.";
            clock.className = "timing-clock";
            startTime = performance.now();
            tick();
        } else if (state == "running") {
            cancelAnimationFrame(frame);
            var time = performance.now() - startTime;
            var error = Math.abs(time - TARGET);
            errors.push(error);
            clock.textContent = (time / 1000).toFixed(3);
            clock.className = "timing-clock " + (error < 100 ? "good" : "bad");

            if (errors.length < ROUNDS) {
                state = "between";
                var sign = time > TARGET ? "+" : "−";
                text.textContent = sign + Math.round(error) + " ms off. Click for the next round.";
            } else {
                state = "";
                var sum = errors.reduce(function (a, b) { return a + b; }, 0);
                var list = errors.map(function (e) { return Math.round(e) + " ms"; }).join(" · ");
                finishTest(sum / ROUNDS, "Average distance to " + (TARGET / 1000).toFixed(3) +
                           " s. Your rounds: " + list);
            }
        }
    }

    registerTest({
        id: "timing",
        name: "Perfect Timing",
        icon: "⏱️",
        description: "Stop the clock at exactly 3.000 seconds.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms off"; },
        start: start,
        stop: function () { cancelAnimationFrame(frame); }
    });
})();
