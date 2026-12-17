// Test 3: Aim Trainer (Koordination)
// Nacheinander erscheinen Ziele an zufaelligen Stellen. Moeglichst schnell treffen.
// Ergebnis: durchschnittliche Zeit pro Ziel. Daneben wird die Treffsicherheit angezeigt.

(function () {
    var TARGETS = 20;
    var hits = 0;
    var misses = 0;
    var lastTime = 0;
    var times = [];
    var field, counter;

    function start(area) {
        hits = 0;
        misses = 0;
        times = [];
        area.innerHTML =
            '<div class="aim-info">Targets left: <b id="aim-left">' + TARGETS + '</b></div>' +
            '<div class="aim-field"><p class="aim-start">Hit the target to start.<br>' +
            '<span>' + TARGETS + ' targets, as fast as you can.</span></p></div>';
        field = area.querySelector(".aim-field");
        counter = document.getElementById("aim-left");

        // Klick daneben = Fehlschuss (erst zaehlen, wenn der Test laeuft)
        field.onpointerdown = function () { if (times.length > 0 || hits > 0) misses++; };

        placeTarget(true); // das erste Ziel steht in der Mitte
    }

    function placeTarget(center) {
        var target = document.createElement("button");
        target.className = "aim-target";
        var size = 60; // muss zur Groesse in style.css passen
        var maxX = field.clientWidth - size;
        var maxY = field.clientHeight - size;
        var x = center ? maxX / 2 : Math.random() * maxX;
        var y = center ? maxY / 2 : Math.random() * maxY;
        target.style.left = x + "px";
        target.style.top = y + "px";
        target.onpointerdown = function (event) {
            event.stopPropagation(); // sonst zaehlt das Feld es als Fehlschuss
            hit(target);
        };
        field.appendChild(target);
    }

    function hit(target) {
        var now = performance.now();
        if (hits == 0) {
            // erstes Ziel startet nur die Zeitmessung
            var startText = field.querySelector(".aim-start");
            if (startText) startText.remove();
        } else {
            times.push(now - lastTime);
        }
        lastTime = now;
        hits++;
        target.remove();
        counter.textContent = TARGETS - times.length;

        if (times.length == TARGETS) {
            var sum = times.reduce(function (a, b) { return a + b; }, 0);
            var accuracy = Math.round(100 * TARGETS / (TARGETS + misses));
            finishTest(sum / TARGETS, "Accuracy: " + accuracy + " % (" + misses + " missed clicks)");
        } else {
            placeTarget(false);
        }
    }

    registerTest({
        id: "aim",
        name: "Aim Trainer",
        icon: "🎯",
        description: "Hit " + TARGETS + " targets as fast as you can.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: function () {}
    });
})();
