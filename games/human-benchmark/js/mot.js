// Test 18: Multiple Object Tracking (aus der Psychologie, Pylyshyn 1988)
// Einige Kugeln leuchten kurz blau auf. Dann sehen alle gleich aus und bewegen sich.
// Danach die markierten Kugeln wiederfinden. Jedes Level: mehr Kugeln, schneller.
// 3 Leben, ein Fehler im Level kostet ein Leben.

(function () {
    var HEIGHT = 420;
    var R = 18;           // Radius einer Kugel
    var LIVES = 3;
    var SHOW_TIME = 2000; // so lange sind die Ziele blau
    var MOVE_TIME = 5000; // so lange bewegen sich die Kugeln

    var canvas, ctx, infoText;
    var level = 1, lives = LIVES;
    var balls = [];
    var targets = 0;      // wie viele Kugeln man verfolgen muss
    var picks = 0;
    var phase = "";       // "show", "move", "pick", "result"
    var frame = null;
    var timers = [];
    var moveStart = 0, lastTime = 0;

    function start(area) {
        stop();
        level = 1;
        lives = LIVES;
        area.innerHTML =
            '<div class="game-info">Level <b id="mot-level">1</b> · Lives <span id="mot-lives"></span></div>' +
            '<div class="play-field"></div>' +
            '<p class="hint" id="mot-info"></p>';
        canvas = makeCanvas(area.querySelector(".play-field"), HEIGHT);
        ctx = canvas.getContext("2d");
        infoText = document.getElementById("mot-info");
        canvas.onpointerdown = function (event) { pick(pointerPos(canvas, event)); };
        newRound();
    }

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    function newRound() {
        document.getElementById("mot-level").textContent = level;
        document.getElementById("mot-lives").textContent = "❤".repeat(lives) + "♡".repeat(LIVES - lives);
        targets = Math.min(2 + level, 6);
        var count = targets + 5;
        var speed = 100 + 20 * level;   // Pixel pro Sekunde
        picks = 0;

        // Kugeln verteilen, moeglichst ohne Ueberlappung
        balls = [];
        for (var i = 0; i < count; i++) {
            var ball, tries = 0;
            do {
                ball = {
                    x: R + Math.random() * (canvas.width - 2 * R),
                    y: R + Math.random() * (canvas.height - 2 * R)
                };
                tries++;
            } while (tries < 100 && balls.some(function (b) { return Math.hypot(b.x - ball.x, b.y - ball.y) < 3 * R; }));
            var angle = Math.random() * 2 * Math.PI;
            ball.vx = Math.cos(angle) * speed;
            ball.vy = Math.sin(angle) * speed;
            ball.target = i < targets;
            ball.picked = false;
            balls.push(ball);
        }

        phase = "show";
        infoText.textContent = "Remember the " + targets + " blue balls!";
        infoText.className = "hint";
        draw();
        later(function () {
            phase = "move";
            infoText.textContent = "Keep your eyes on them…";
            moveStart = performance.now();
            lastTime = moveStart;
            frame = requestAnimationFrame(move);
        }, SHOW_TIME);
    }

    function move(now) {
        var dt = Math.max(0, now - lastTime) / 1000;
        lastTime = now;
        balls.forEach(function (b) {
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            // an den Waenden abprallen
            if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); }
            if (b.x > canvas.width - R) { b.x = canvas.width - R; b.vx = -Math.abs(b.vx); }
            if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
            if (b.y > canvas.height - R) { b.y = canvas.height - R; b.vy = -Math.abs(b.vy); }
        });
        draw();
        if (now - moveStart >= MOVE_TIME) {
            phase = "pick";
            infoText.textContent = "Click the " + targets + " balls you followed.";
        } else {
            frame = requestAnimationFrame(move);
        }
    }

    function pick(p) {
        if (phase != "pick") return;
        var ball = balls.find(function (b) { return !b.picked && Math.hypot(b.x - p.x, b.y - p.y) <= R + 4; });
        if (!ball) return;
        ball.picked = true;
        picks++;
        draw();
        if (picks < targets) return;

        // alle Klicks gemacht -> auswerten
        phase = "result";
        var correct = balls.filter(function (b) { return b.picked && b.target; }).length;
        if (correct == targets) {
            level++;
            infoText.textContent = "Perfect! Next level.";
            infoText.className = "hint good";
        } else {
            lives--;
            infoText.textContent = correct + " of " + targets + " correct. You lose a life.";
            infoText.className = "hint bad";
        }
        draw();
        later(function () {
            if (lives == 0) {
                var score = level - 1;
                finishTest(score, score > 0
                    ? "You followed up to " + Math.min(2 + score, 6) + " balls at once."
                    : "Keep your eyes on the blue balls while they move.");
            } else {
                newRound();
            }
        }, 1600);
    }

    function draw() {
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        balls.forEach(function (b) {
            var color = "#bbbbbb";
            if (phase == "show" && b.target) color = "#4fa3ff";
            if (b.picked) color = (phase == "result") ? (b.target ? "#4caf50" : "#ff5252") : "#ffd54f";
            ctx.beginPath();
            ctx.arc(b.x, b.y, R, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
            // nach dem Auswerten die verpassten Ziele umranden
            if (phase == "result" && b.target && !b.picked) {
                ctx.strokeStyle = "#4fa3ff";
                ctx.lineWidth = 4;
                ctx.stroke();
            }
        });
    }

    function stop() {
        cancelAnimationFrame(frame);
        timers.forEach(clearTimeout);
        timers = [];
        phase = "";
    }

    registerTest({
        id: "mot",
        name: "Object Tracking",
        icon: "🔵",
        description: "Follow the marked balls while they move around.",
        better: "higher",
        format: function (v) { return "Level " + v; },
        start: start,
        stop: stop
    });
})();
