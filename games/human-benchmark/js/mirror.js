// Test 15: Spiegel-Maus
// Wie der Aim Trainer, aber die Steuerung ist gespiegelt:
// Maus nach links -> Zeiger nach rechts, Maus nach oben -> Zeiger nach unten.

(function () {
    var TARGETS = 10;
    var HEIGHT = 420;
    var RADIUS = 30;

    var canvas, ctx, counter;
    var cursor = { x: -100, y: -100 };   // gespiegelter Zeiger (anfangs unsichtbar)
    var target;
    var hits = 0, misses = 0;
    var times = [];
    var lastTime = 0;

    function start(area) {
        hits = 0;
        misses = 0;
        times = [];
        cursor = { x: -100, y: -100 };
        area.innerHTML =
            '<div class="game-info">Targets left <b id="mirror-left">' + TARGETS + '</b></div>' +
            '<div class="play-field"></div>' +
            '<p class="hint">Everything is mirrored! Hit the target in the middle to start.</p>';
        canvas = makeCanvas(area.querySelector(".play-field"), HEIGHT);
        canvas.classList.add("no-cursor");   // echten Mauszeiger ausblenden
        ctx = canvas.getContext("2d");
        counter = document.getElementById("mirror-left");
        target = { x: canvas.width / 2, y: canvas.height / 2 };

        canvas.onpointermove = function (event) {
            var p = pointerPos(canvas, event);
            cursor.x = canvas.width - p.x;    // waagrecht spiegeln
            cursor.y = canvas.height - p.y;   // senkrecht spiegeln
            draw();
        };
        canvas.onpointerdown = shoot;
        draw();
    }

    function shoot() {
        var d = Math.hypot(cursor.x - target.x, cursor.y - target.y);
        if (d > RADIUS) {
            if (hits > 0) misses++;
            return;
        }
        var now = performance.now();
        if (hits > 0) times.push(now - lastTime);   // erstes Ziel startet nur die Zeit
        lastTime = now;
        hits++;
        counter.textContent = TARGETS - times.length;

        if (times.length == TARGETS) {
            var accuracy = Math.round(100 * TARGETS / (TARGETS + misses));
            finishTest(average(times), "Accuracy: " + accuracy + " % (" + misses + " missed clicks)");
            return;
        }
        // neues Ziel, nicht zu nah am alten
        var next;
        do {
            next = {
                x: RADIUS + Math.random() * (canvas.width - 2 * RADIUS),
                y: RADIUS + Math.random() * (canvas.height - 2 * RADIUS)
            };
        } while (Math.hypot(next.x - target.x, next.y - target.y) < 150);
        target = next;
        draw();
    }

    function draw() {
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawTarget(ctx, target.x, target.y, RADIUS);

        // gespiegelter Zeiger als Fadenkreuz
        ctx.strokeStyle = "#4fa3ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cursor.x, cursor.y, 8, 0, 2 * Math.PI);
        ctx.moveTo(cursor.x - 16, cursor.y); ctx.lineTo(cursor.x + 16, cursor.y);
        ctx.moveTo(cursor.x, cursor.y - 16); ctx.lineTo(cursor.x, cursor.y + 16);
        ctx.stroke();
    }

    registerTest({
        id: "mirror",
        name: "Mirror Aim",
        icon: "🪞",
        description: "Hit targets with mirrored mouse controls.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: function () {}
    });
})();
