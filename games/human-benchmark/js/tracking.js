// Test 6: Tracking (Koordination)
// Ein Ziel bewegt sich durch das Feld. Die Maus soll moeglichst lange darauf bleiben.
// Ergebnis: Anteil der Zeit (in %), in der die Maus auf dem Ziel war.

(function () {
    var DURATION = 15000;  // 15 Sekunden
    var SIZE = 70;         // Durchmesser des Ziels (muss zu style.css passen)

    var frame = null;
    var running = false;
    var startTime = 0;
    var lastTime = 0;
    var onTarget = 0;      // Zeit auf dem Ziel in ms
    var x, y, speedX, speedY;
    var mouseX = -1000, mouseY = -1000;
    var field, target, timeText, percentText;

    function start(area) {
        cancelAnimationFrame(frame);
        running = false;
        onTarget = 0;
        area.innerHTML =
            '<div class="game-info">Time left <b id="track-time">' + DURATION / 1000 + '.0</b> s' +
            ' · On target <b id="track-percent">0</b> %</div>' +
            '<div class="track-field"><div class="track-target"></div>' +
            '<p class="track-start">Move your mouse onto the circle and click it to start.</p></div>';
        field = area.querySelector(".track-field");
        target = area.querySelector(".track-target");
        timeText = document.getElementById("track-time");
        percentText = document.getElementById("track-percent");

        // Ziel in die Mitte setzen
        x = (field.clientWidth - SIZE) / 2;
        y = (field.clientHeight - SIZE) / 2;
        moveTarget();

        // Mausposition relativ zum Feld merken
        field.onpointermove = function (event) {
            var rect = field.getBoundingClientRect();
            mouseX = event.clientX - rect.left;
            mouseY = event.clientY - rect.top;
        };
        field.onpointerleave = function () { mouseX = -1000; mouseY = -1000; };
        target.onpointerdown = function () { if (!running) begin(); };
    }

    function moveTarget() {
        target.style.left = x + "px";
        target.style.top = y + "px";
    }

    function begin() {
        running = true;
        field.querySelector(".track-start").remove();
        var angle = Math.random() * 2 * Math.PI;
        speedX = Math.cos(angle) * 0.2; // Pixel pro Millisekunde
        speedY = Math.sin(angle) * 0.2;
        startTime = performance.now();
        lastTime = startTime;
        frame = requestAnimationFrame(update);
    }

    function update(now) {
        var dt = Math.max(0, now - lastTime);  // Zeit seit dem letzten Bild
        lastTime = now;
        var elapsed = Math.max(0, now - startTime);

        // Richtung immer wieder leicht zufaellig aendern, Tempo steigt langsam
        var speed = 0.2 + 0.25 * (elapsed / DURATION);
        var angle = Math.atan2(speedY, speedX) + (Math.random() - 0.5) * 0.3;
        speedX = Math.cos(angle) * speed;
        speedY = Math.sin(angle) * speed;

        x += speedX * dt;
        y += speedY * dt;

        // an den Raendern abprallen
        var maxX = field.clientWidth - SIZE;
        var maxY = field.clientHeight - SIZE;
        if (x < 0)    { x = 0;    speedX = Math.abs(speedX); }
        if (x > maxX) { x = maxX; speedX = -Math.abs(speedX); }
        if (y < 0)    { y = 0;    speedY = Math.abs(speedY); }
        if (y > maxY) { y = maxY; speedY = -Math.abs(speedY); }
        moveTarget();

        // ist die Maus im Kreis? (Abstand zum Mittelpunkt kleiner als der Radius)
        var dx = mouseX - (x + SIZE / 2);
        var dy = mouseY - (y + SIZE / 2);
        var hit = Math.sqrt(dx * dx + dy * dy) <= SIZE / 2;
        if (hit) onTarget += dt;
        target.className = "track-target" + (hit ? " hit" : "");

        var percent = 100 * onTarget / Math.max(elapsed, 1);
        timeText.textContent = Math.max(0, (DURATION - elapsed) / 1000).toFixed(1);
        percentText.textContent = Math.round(percent);

        if (elapsed >= DURATION) {
            running = false;
            finishTest(Math.round(100 * onTarget / elapsed),
                       "You kept the cursor on the target for " +
                       (onTarget / 1000).toFixed(1) + " of " + DURATION / 1000 + " seconds.");
        } else {
            frame = requestAnimationFrame(update);
        }
    }

    registerTest({
        id: "tracking",
        name: "Tracking",
        icon: "🖱️",
        description: "Keep your cursor on a moving target.",
        better: "higher",
        format: function (v) { return Math.round(v) + " %"; },
        start: start,
        stop: function () { cancelAnimationFrame(frame); running = false; }
    });
})();
