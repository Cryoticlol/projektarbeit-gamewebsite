// Test 12: Rhythmus halten
// 3 Runden mit verschiedenen Tempos (langsam, mittel, schnell in zufaelliger Reihenfolge).
// Jede Runde: ein Takt blinkt (und piept) 8-mal. Danach im gleichen Takt weiterklicken:
// der erste Klick startet die Messung, danach zaehlen 8 Abstaende zwischen den Klicks.
// Ergebnis: durchschnittliche Abweichung vom Takt in Prozent
// (Prozent statt ms, damit schnelle und langsame Tempos fair verglichen werden).

(function () {
    var BEATS = 8;        // vorgegebene Schlaege pro Runde
    var TAPS = 8;         // gemessene Abstaende pro Runde (nach dem Startklick)
    // Tempo-Bereiche in Schlaegen pro Minute (BPM): langsam, mittel, schnell
    var TEMPOS = [[60, 80], [95, 115], [135, 160]];

    var state = "";       // "idle", "listen", "tap", "between"
    var timers = [];
    var tempos = [];      // die BPM der 3 Runden
    var round = 0;
    var interval = 0;     // Abstand zwischen zwei Schlaegen in ms
    var intervals = [];   // eigene Abstaende in dieser Runde
    var errors = [];      // Abweichungen aller Runden in Prozent
    var summary = [];     // Text pro Runde fuer das Ergebnis
    var lastTap = null;   // null = Startklick fehlt noch
    var audio = null;
    var box, dot, text;

    function start(area) {
        clearAll();
        errors = [];
        summary = [];
        round = 0;
        // fuer jeden Bereich ein zufaelliges Tempo, dann die Reihenfolge mischen
        tempos = TEMPOS.map(function (r) { return Math.round(r[0] + Math.random() * (r[1] - r[0])); });
        tempos.sort(function () { return Math.random() - 0.5; });

        area.innerHTML =
            '<div class="game-info">Round <b id="rhythm-round">1</b> / ' + tempos.length +
            ' · Tempo <b id="rhythm-bpm">?</b> BPM · Taps <b id="rhythm-count">0</b> / ' + TAPS + '</div>' +
            '<div class="rhythm-box"><div class="rhythm-dot"></div>' +
            '<div class="rhythm-text">Each round has a different beat. Watch it, and when it stops, ' +
            'keep clicking in the same rhythm.<br>Click to start.</div></div>';
        box = area.querySelector(".rhythm-box");
        dot = area.querySelector(".rhythm-dot");
        text = area.querySelector(".rhythm-text");
        box.onpointerdown = onPress;
        state = "idle";
    }

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }

    // kurzer Piepton mit der Web Audio API (falls der Browser das kann)
    function beep(frequency) {
        try {
            if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
            var osc = audio.createOscillator();
            var gain = audio.createGain();
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.2, audio.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.1);
            osc.connect(gain);
            gain.connect(audio.destination);
            osc.start();
            osc.stop(audio.currentTime + 0.1);
        } catch (e) {}
    }

    function pulse(className) {
        dot.classList.add(className);
        later(function () { dot.classList.remove(className); }, 100);
    }

    function startRound() {
        state = "listen";
        intervals = [];
        interval = 60000 / tempos[round];   // BPM in ms umrechnen
        document.getElementById("rhythm-round").textContent = round + 1;
        document.getElementById("rhythm-bpm").textContent = tempos[round];
        document.getElementById("rhythm-count").textContent = 0;
        text.textContent = "Listen and watch…";
        text.className = "rhythm-text";
        for (var i = 0; i < BEATS; i++) scheduleBeat(i);
    }

    function scheduleBeat(i) {
        later(function () {
            pulse("on");
            beep(660 + round * 220);   // jede Runde ein etwas anderer Ton
            if (i == BEATS - 1) {
                // letzter Schlag: ab jetzt klickt der Spieler alleine.
                // Die Zeit startet erst mit seinem ersten Klick.
                lastTap = null;
                state = "tap";
                text.textContent = "Now it's your turn! Your first click starts the timer.";
            }
        }, 500 + i * interval);
    }

    function onPress() {
        if (state == "idle" || state == "between") {
            startRound();
        } else if (state == "tap") {
            var now = performance.now();
            if (lastTap === null) {
                // erster Klick: nur die Zeit starten, noch nichts messen
                lastTap = now;
                pulse("tap");
                text.textContent = "Keep going…";
                return;
            }
            intervals.push(now - lastTap);
            lastTap = now;
            pulse("tap");
            document.getElementById("rhythm-count").textContent = intervals.length;
            if (intervals.length == TAPS) endRound();
        }
        // waehrend "listen" darf man mitklicken, das zaehlt aber nicht
    }

    function endRound() {
        var msOff = average(intervals.map(function (t) { return Math.abs(t - interval); }));
        intervals.forEach(function (t) { errors.push(100 * Math.abs(t - interval) / interval); });
        summary.push(tempos[round] + " BPM: " + Math.round(msOff) + " ms off");
        round++;

        if (round < tempos.length) {
            state = "between";
            text.textContent = Math.round(msOff) + " ms off on average. Click for the next beat.";
            text.className = "rhythm-text " + (msOff < 40 ? "good" : "bad");
        } else {
            state = "";
            finishTest(average(errors), summary.join(" · "));
        }
    }

    registerTest({
        id: "beat",   // neue id, weil das Ergebnis jetzt in % statt ms ist
        name: "Keep the Beat",
        icon: "🥁",
        description: "Keep three different beats going after they stop.",
        better: "lower",
        format: function (v) { return v.toFixed(1) + " % off"; },
        start: start,
        stop: clearAll
    });
})();
