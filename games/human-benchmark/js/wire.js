// Test 13: Heisser Draht
// Die Maus durch einen kurvigen Gang von START bis ZIEL fuehren, ohne die Wand zu beruehren.
// Wer den Gang verlaesst, muss an der gleichen Stelle wieder hinein.
// Ergebnis: Zeit + 1 Sekunde Strafe pro Beruehrung.

(function () {
    var HEIGHT = 420;
    var TRACK = 40;        // Breite des Gangs in Pixeln
    var PENALTY = 1;       // Strafe pro Beruehrung in Sekunden

    var canvas, ctx;
    var path = [];         // viele Punkte entlang der Mittellinie
    var lengths = [];      // Weglaenge bis zu jedem Punkt
    var total = 0;         // Laenge des ganzen Gangs
    var state = "";        // "idle", "running", "done"
    var outside = false;
    var touches = 0;
    var progress = 0;      // wie weit man schon gekommen ist (in Pixeln)
    var exitProgress = 0;  // wo man den Gang verlassen hat
    var lastPos = null;
    var startTime = 0;
    var frame = null;

    function start(area) {
        stop();
        area.innerHTML =
            '<div class="game-info">Time <b id="wire-time">0.00</b> s · Touches <b id="wire-touches">0</b></div>' +
            '<div class="play-field"></div>' +
            '<p class="hint" id="wire-text">Move your mouse onto START, then follow the path to GOAL without touching the walls.</p>';
        canvas = makeCanvas(area.querySelector(".play-field"), HEIGHT);
        ctx = canvas.getContext("2d");
        state = "idle";
        outside = false;
        touches = 0;
        progress = 0;
        makePath();
        draw();

        canvas.onpointermove = function (event) { onMove(pointerPos(canvas, event)); };
        canvas.onpointerleave = function () {
            if (state == "running" && !outside) leaveTrack();
        };
    }

    // ---------- Gang erzeugen ----------

    function makePath() {
        var w = canvas.width, h = canvas.height;
        var points = [];
        var n = 7;
        for (var i = 0; i < n; i++) {
            var x = 50 + i * (w - 100) / (n - 1);
            var y = (i == 0 || i == n - 1) ? h / 2 : 60 + Math.random() * (h - 120);
            points.push({ x: x, y: y });
        }
        // Catmull-Rom-Kurve: macht aus den Eckpunkten eine glatte Kurve
        path = [];
        for (var j = 0; j < n - 1; j++) {
            var p0 = points[Math.max(j - 1, 0)], p1 = points[j];
            var p2 = points[j + 1], p3 = points[Math.min(j + 2, n - 1)];
            for (var s = 0; s < 20; s++) path.push(catmullRom(p0, p1, p2, p3, s / 20));
        }
        path.push(points[n - 1]);

        lengths = [0];
        for (var k = 1; k < path.length; k++) {
            lengths.push(lengths[k - 1] + distance(path[k - 1], path[k]));
        }
        total = lengths[lengths.length - 1];
    }

    function catmullRom(p0, p1, p2, p3, t) {
        function f(a, b, c, d) {
            return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t +
                          (-a + 3 * b - 3 * c + d) * t * t * t);
        }
        return { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
    }

    function distance(a, b) {
        return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
    }

    // naechster Punkt auf der Mittellinie: Abstand dorthin und wie weit er im Gang liegt
    function nearest(p) {
        var best = { dist: Infinity, along: 0 };
        for (var i = 0; i < path.length - 1; i++) {
            var a = path[i], b = path[i + 1];
            var dx = b.x - a.x, dy = b.y - a.y;
            var len2 = dx * dx + dy * dy;
            var t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
            var c = { x: a.x + t * dx, y: a.y + t * dy };
            var d = distance(p, c);
            if (d < best.dist) best = { dist: d, along: lengths[i] + t * Math.sqrt(len2) };
        }
        return best;
    }

    // ---------- Spiel ----------

    function onMove(p) {
        if (state == "idle") {
            if (distance(p, path[0]) < TRACK / 2) {
                state = "running";
                startTime = performance.now();
                lastPos = p;
                document.getElementById("wire-text").textContent = "Go! Follow the path to GOAL.";
                frame = requestAnimationFrame(tick);
            }
            return;
        }
        if (state != "running") return;

        // auch die Punkte zwischen zwei Mausbewegungen pruefen,
        // sonst koennte man bei schneller Bewegung durch die Wand "springen"
        var steps = Math.max(1, Math.ceil(distance(lastPos, p) / 4));
        for (var i = 1; i <= steps && state == "running"; i++) {
            check({
                x: lastPos.x + (p.x - lastPos.x) * i / steps,
                y: lastPos.y + (p.y - lastPos.y) * i / steps
            });
        }
        lastPos = p;
        draw();
    }

    function check(p) {
        var n = nearest(p);
        var inside = n.dist <= TRACK / 2;
        if (!outside) {
            if (!inside) {
                leaveTrack();
            } else if (Math.abs(n.along - progress) < 60) {
                progress = Math.max(progress, n.along);
                if (progress >= total - TRACK / 2) finish();
            }
        } else if (inside && Math.abs(n.along - exitProgress) < 60) {
            outside = false;  // an der richtigen Stelle wieder hineingekommen
            document.getElementById("wire-text").textContent = "Back on track!";
        }
    }

    function leaveTrack() {
        outside = true;
        touches++;
        exitProgress = progress;
        document.getElementById("wire-touches").textContent = touches;
        document.getElementById("wire-text").textContent =
            "Touched the wall! Go back to where you left the path.";
        draw();
    }

    function tick() {
        document.getElementById("wire-time").textContent =
            ((performance.now() - startTime) / 1000).toFixed(2);
        if (state == "running") frame = requestAnimationFrame(tick);
    }

    function finish() {
        state = "done";
        cancelAnimationFrame(frame);
        var seconds = (performance.now() - startTime) / 1000;
        finishTest(seconds + touches * PENALTY,
                   seconds.toFixed(2) + " s + " + touches + (touches == 1 ? " touch" : " touches") +
                   " × " + PENALTY + " s penalty");
    }

    // ---------- Zeichnen ----------

    function strokePath(upTo, width, color) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (var i = 1; i < path.length && lengths[i] <= upTo; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke();
    }

    function circle(p, color, label) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, TRACK / 2, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";
        ctx.fillText(label, p.x, p.y + 4);
    }

    function draw() {
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        strokePath(total, TRACK + 6, outside ? "#c62828" : "#666666");   // Wand
        strokePath(total, TRACK, "#2e2e2e");                             // Gang
        if (progress > 0) strokePath(progress, 6, "#4fa3ff");            // geschaffter Weg
        circle(path[0], "#2e9d4a", "START");
        circle(path[path.length - 1], "#2b87d1", "GOAL");
    }

    function stop() {
        cancelAnimationFrame(frame);
        state = "";
    }

    registerTest({
        id: "wire",
        name: "Steady Hand",
        icon: "〰️",
        description: "Guide your mouse through the path without touching the walls.",
        better: "lower",
        format: function (v) { return v.toFixed(2) + " s"; },
        start: start,
        stop: stop
    });
})();
