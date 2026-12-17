// Test 1: Reaktionszeit
// Die Box ist rot. Nach einer zufaelligen Zeit wird sie gruen -> so schnell wie moeglich klicken.
// Es gibt 5 Runden, das Ergebnis ist der Durchschnitt.

// (function () { ... })(); sorgt dafuer, dass die Variablen nur in dieser Datei gelten
// und sich nicht mit den anderen Tests in die Quere kommen.
(function () {
    var ROUNDS = 5;
    var state = "";     // "idle", "wait", "go", "between", "early"
    var timer = null;
    var startTime = 0;
    var times = [];
    var box;

    function start(area) {
        clearTimeout(timer);
        times = [];
        area.innerHTML = '<div class="reaction-box"></div>';
        box = area.querySelector(".reaction-box");
        // pointerdown statt click: reagiert schon beim Druecken, nicht erst beim Loslassen
        box.onpointerdown = onPress;
        state = "idle";
        show("idle", "Click to start",
             "When the box turns green, click as fast as you can. " + ROUNDS + " rounds.");
    }

    function show(color, bigText, smallText) {
        box.className = "reaction-box " + color;
        box.innerHTML = '<div class="big">' + bigText + '</div>' +
                        '<div class="small">' + smallText + '</div>';
    }

    function nextRound() {
        state = "wait";
        show("wait", "Wait for green…", "Round " + (times.length + 1) + " / " + ROUNDS);
        var delay = 1500 + Math.random() * 3000; // 1,5 bis 4,5 Sekunden
        timer = setTimeout(function () {
            state = "go";
            show("go", "Click!", "");
            startTime = performance.now(); // genauer als Date.now()
        }, delay);
    }

    function onPress() {
        if (state == "idle" || state == "between" || state == "early") {
            nextRound();
        } else if (state == "wait") {
            // zu frueh geklickt -> Runde zaehlt nicht
            clearTimeout(timer);
            state = "early";
            show("early", "Too soon!", "Click to try this round again.");
        } else if (state == "go") {
            var time = performance.now() - startTime;
            times.push(time);
            if (times.length < ROUNDS) {
                state = "between";
                show("idle", Math.round(time) + " ms", "Click to keep going");
            } else {
                var sum = times.reduce(function (a, b) { return a + b; }, 0);
                var list = times.map(function (t) { return Math.round(t) + " ms"; }).join(" · ");
                finishTest(sum / times.length, "Your times: " + list);
            }
        }
    }

    registerTest({
        id: "reaction",
        name: "Reaction Time",
        icon: "⚡",
        description: "Click as soon as the box turns green.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: function () { clearTimeout(timer); }
    });
})();
