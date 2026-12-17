// Test 16: Zwei Aufgaben gleichzeitig
// Mit A / D (oder Pfeiltasten) einen Ball auf einem Balken halten
// und gleichzeitig mit der Maus Ziele abschiessen. 30 Sekunden.
// Ergebnis: Anzahl getroffener Ziele. Faellt der Ball runter, ist das Spiel vorbei.

(function () {
    var DURATION = 30000;
    var HEIGHT = 420;
    var RADIUS = 26;     // Ziel
    var BAR_Y = HEIGHT - 45;

    var canvas, ctx;
    var state = "";      // "idle", "running", "done"
    var frame = null;
    var ball, speed, drift;  // Ballposition -1 (links) bis 1 (rechts)
    var keys = { left: false, right: false };
    var target;
    var hits = 0;
    var startTime = 0, lastTime = 0;

    function start(area) {
        stop();
        hits = 0;
        ball = 0; speed = 0; drift = 0;
        area.innerHTML =
            '<div class="game-info">Time left <b id="dual-time">' + DURATION / 1000 + '</b> s' +
            ' · Targets <b id="dual-hits">0</b></div>' +
            '<div class="play-field"></div>' +
            '<p class="hint">Keep the ball on the bar with <b>A</b> / <b>D</b> (or ← / →) ' +
            'and click the targets with your mouse. Click to start.</p>';
        canvas = makeCanvas(area.querySelector(".play-field"), HEIGHT);
        ctx = canvas.getContext("2d");
        target = null;

        canvas.onpointerdown = function (event) {
            if (state == "idle") begin();
            else if (state == "running") shoot(pointerPos(canvas, event));
        };
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("keyup", onKeyUp);
        state = "idle";
        draw();
    }

    function setKey(event, down) {
        var k = event.key.toLowerCase();
        if (k == "a" || k == "arrowleft") keys.left = down;
        else if (k == "d" || k == "arrowright") keys.right = down;
        else return;
        if (state == "running") event.preventDefault();  // Seite soll nicht scrollen
    }
    function onKeyDown(event) { setKey(event, true); }
    function onKeyUp(event) { setKey(event, false); }

    function begin() {
        state = "running";
        newTarget();
        startTime = performance.now();
        lastTime = startTime;
        frame = requestAnimationFrame(update);
    }

    function newTarget() {
        target = {
            x: RADIUS + Math.random() * (canvas.width - 2 * RADIUS),
            y: RADIUS + Math.random() * (BAR_Y - 80 - RADIUS)
        };
    }

    function shoot(p) {
        if (Math.hypot(p.x - target.x, p.y - target.y) <= RADIUS) {
            hits++;
            document.getElementById("dual-hits").textContent = hits;
            newTarget();
        }
    }

    function update(now) {
        var dt = Math.min(0.05, Math.max(0, now - lastTime) / 1000); // Sekunden seit letztem Bild
        lastTime = now;

        // Balken ist wackelig: zufaelliger Wind + der Ball rollt von der Mitte weg
        drift += (Math.random() - 0.5) * 3 * dt;
        drift = Math.max(-0.8, Math.min(0.8, drift));
        var input = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        var acceleration = drift + 1.2 * ball + input * 2.2;
        speed += acceleration * dt;
        speed *= 1 - 0.6 * dt;   // etwas Reibung
        ball += speed * dt;

        var elapsed = now - startTime;
        document.getElementById("dual-time").textContent =
            Math.max(0, Math.ceil((DURATION - elapsed) / 1000));
        draw();

        if (Math.abs(ball) > 1) {
            end("The ball fell off after " + (elapsed / 1000).toFixed(1) + " seconds.");
        } else if (elapsed >= DURATION) {
            end("You kept the ball on the bar for all " + DURATION / 1000 + " seconds!");
        } else {
            frame = requestAnimationFrame(update);
        }
    }

    function end(message) {
        state = "done";
        stop();
        finishTest(hits, message);
    }

    function draw() {
        var w = canvas.width;
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, w, canvas.height);

        // Trennlinie zwischen Zielbereich und Balken
        ctx.fillStyle = "#2a2a2a";
        ctx.fillRect(0, BAR_Y - 60, w, 2);

        if (target) drawTarget(ctx, target.x, target.y, RADIUS);

        // Balken und Ball
        var barWidth = w * 0.5;
        ctx.fillStyle = "#888888";
        ctx.fillRect(w / 2 - barWidth / 2, BAR_Y, barWidth, 8);
        ctx.beginPath();
        ctx.arc(w / 2 + ball * barWidth / 2, BAR_Y - 14, 14, 0, 2 * Math.PI);
        ctx.fillStyle = Math.abs(ball) > 0.7 ? "#ff9800" : "#4fa3ff";  // orange = Gefahr
        ctx.fill();

        if (state == "idle") {
            ctx.fillStyle = "#aaaaaa";
            ctx.font = "20px Arial";
            ctx.textAlign = "center";
            ctx.fillText("Click to start", w / 2, 150);
        }
    }

    function stop() {
        cancelAnimationFrame(frame);
        document.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("keyup", onKeyUp);
        keys = { left: false, right: false };
    }

    registerTest({
        id: "dual",
        name: "Dual Task",
        icon: "🤹",
        description: "Balance a ball with the keyboard while clicking targets.",
        better: "higher",
        format: function (v) { return v + (v == 1 ? " target" : " targets"); },
        start: start,
        stop: stop
    });
})();
