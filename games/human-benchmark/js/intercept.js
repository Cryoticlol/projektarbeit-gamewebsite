// Test 11: Abfangen
// Ein Ball rollt nach rechts und verschwindet hinter einer Wand.
// Klicken, wenn er die gelbe Linie erreicht. Ergebnis: durchschnittliche Abweichung in ms.

(function () {
    var ROUNDS = 5;
    var HEIGHT = 260;
    var BALL = 14;       // Radius des Balls

    var canvas, ctx, text;
    var state = "";      // "idle", "moving", "between"
    var frame = null;
    var timer = null;
    var startTime = 0;
    var speed = 0;       // Pixel pro Millisekunde
    var arrival = 0;     // nach wie vielen ms der Ball die Linie erreicht
    var errors = [];
    var startX, wallStart, wallEnd, lineX;

    function start(area) {
        stop();
        errors = [];
        area.innerHTML =
            '<div class="game-info">Ball <b id="ic-round">1</b> / ' + ROUNDS + '</div>' +
            '<div class="play-field"></div>' +
            '<p class="hint" id="ic-text">The ball disappears behind the wall. ' +
            'Click the moment it reaches the yellow line. Click to start.</p>';
        canvas = makeCanvas(area.querySelector(".play-field"), HEIGHT);
        ctx = canvas.getContext("2d");
        text = document.getElementById("ic-text");

        var w = canvas.width;
        startX = 40;
        wallStart = w * 0.45;
        wallEnd = w * 0.92;
        lineX = w * 0.75;

        canvas.onpointerdown = onPress;
        state = "idle";
        draw(startX, false);
    }

    // reveal = true: Ball wird auch hinter der Wand gezeigt (nach dem Klick)
    function draw(ballX, reveal) {
        var w = canvas.width, h = canvas.height;
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, w, h);

        if (!reveal) drawBall(ballX, "#4fa3ff");

        ctx.fillStyle = "#4a4a4a";                       // Wand
        ctx.fillRect(wallStart, 30, wallEnd - wallStart, h - 60);

        ctx.strokeStyle = "#ffd54f";                     // Ziellinie
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lineX, 15);
        ctx.lineTo(lineX, h - 15);
        ctx.stroke();

        if (reveal) drawBall(ballX, "rgba(79, 163, 255, 0.8)");
    }

    function drawBall(x, color) {
        ctx.beginPath();
        ctx.arc(x, canvas.height / 2, BALL, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
    }

    function nextRound() {
        state = "moving";
        document.getElementById("ic-round").textContent = errors.length + 1;
        text.textContent = "Click when the ball reaches the line!";
        text.className = "hint";
        speed = 0.25 + Math.random() * 0.3;
        arrival = (lineX - startX) / speed;
        startTime = performance.now();
        frame = requestAnimationFrame(move);
    }

    function move() {
        var t = performance.now() - startTime;
        var x = startX + speed * t;
        draw(x, false);
        if (t > arrival + 1000) {
            record(1000, x, true);           // gar nicht geklickt
        } else {
            frame = requestAnimationFrame(move);
        }
    }

    function onPress() {
        if (state == "idle" || state == "between") {
            nextRound();
        } else if (state == "moving") {
            cancelAnimationFrame(frame);
            var t = performance.now() - startTime;
            record(t - arrival, startX + speed * t, false);
        }
    }

    function record(error, x, missed) {
        errors.push(Math.abs(error));
        draw(x, true);
        if (missed) {
            text.textContent = "Missed! (counts as 1000 ms)";
        } else if (error < 0) {
            text.textContent = Math.round(-error) + " ms too early.";
        } else {
            text.textContent = Math.round(error) + " ms too late.";
        }
        text.className = "hint " + (Math.abs(error) < 50 ? "good" : "bad");

        if (errors.length < ROUNDS) {
            state = "between";
            text.textContent += " Click for the next ball.";
        } else {
            state = "";
            var list = errors.map(function (e) { return Math.round(e) + " ms"; }).join(" · ");
            timer = setTimeout(function () {
                finishTest(average(errors), "Average distance from the line. Your balls: " + list);
            }, 1200);
        }
    }

    function stop() {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
    }

    registerTest({
        id: "intercept",
        name: "Interception",
        icon: "⚾",
        description: "Guess when the hidden ball reaches the line.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms off"; },
        start: start,
        stop: stop
    });
})();
