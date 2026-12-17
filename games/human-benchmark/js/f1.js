// Test 10: F1-Startampel
// Fuenf rote Lampen gehen nacheinander an. Nach einer zufaelligen Pause gehen alle aus.
// Genau dann klicken. Wer vorher klickt, macht einen Fruehstart. 3 Starts, Durchschnitt zaehlt.

(function () {
    var ROUNDS = 3;
    var LIGHTS = 5;

    var state = "";      // "idle", "lighting", "go", "between", "early"
    var timers = [];
    var startTime = 0;
    var times = [];
    var box, lamps, text;

    function start(area) {
        clearAll();
        times = [];
        var lampHtml = "";
        for (var i = 0; i < LIGHTS; i++) lampHtml += '<div class="f1-lamp"></div>';
        area.innerHTML =
            '<div class="game-info">Start <b id="f1-round">1</b> / ' + ROUNDS + '</div>' +
            '<div class="f1-box">' +
                '<div class="f1-lights">' + lampHtml + '</div>' +
                '<div class="f1-text">Click to start. When all lights go out, click as fast as you can.</div>' +
            '</div>';
        box = area.querySelector(".f1-box");
        lamps = area.querySelectorAll(".f1-lamp");
        text = area.querySelector(".f1-text");
        box.onpointerdown = onPress;
        state = "idle";
    }

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }

    // die ersten n Lampen einschalten, den Rest aus
    function setLights(n) {
        lamps.forEach(function (lamp, i) { lamp.classList.toggle("on", i < n); });
    }

    function startSequence() {
        state = "lighting";
        setLights(0);
        text.textContent = "";
        text.className = "f1-text";
        document.getElementById("f1-round").textContent = times.length + 1;
        for (var n = 1; n <= LIGHTS; n++) scheduleLight(n);
    }

    function scheduleLight(n) {
        later(function () {
            setLights(n);
            if (n == LIGHTS) later(lightsOut, 200 + Math.random() * 2800); // zufaellige Pause
        }, n * 800);
    }

    function lightsOut() {
        setLights(0);
        state = "go";
        startTime = performance.now();
    }

    function onPress() {
        if (state == "idle" || state == "between" || state == "early") {
            startSequence();
        } else if (state == "lighting") {
            clearAll();
            setLights(0);
            state = "early";
            text.textContent = "Jump start! Click to try again.";
            text.className = "f1-text bad";
        } else if (state == "go") {
            var time = performance.now() - startTime;
            times.push(time);
            if (times.length < ROUNDS) {
                state = "between";
                text.textContent = Math.round(time) + " ms. Click for the next start.";
            } else {
                state = "";
                var list = times.map(function (t) { return Math.round(t) + " ms"; }).join(" · ");
                finishTest(average(times), "Your starts: " + list);
            }
        }
    }

    registerTest({
        id: "f1",
        name: "F1 Start",
        icon: "🏎️",
        description: "Click when all five lights go out.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: clearAll
    });
})();
