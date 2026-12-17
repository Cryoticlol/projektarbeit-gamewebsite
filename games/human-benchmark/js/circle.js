// Test 14: Perfekter Kreis
// Mit gedrueckter Maustaste einen Kreis um den Punkt in der Mitte zeichnen.
// Ergebnis: wie rund der Kreis ist, in Prozent.

(function () {
    var HEIGHT = 420;
    var canvas, ctx, text;
    var points = [];
    var drawing = false;
    var timer = null;
    var center;

    function start(area) {
        clearTimeout(timer);
        points = [];
        drawing = false;
        area.innerHTML =
            '<div class="play-field"></div>' +
            '<p class="hint" id="circle-text">Hold the mouse button and draw a circle around the dot.</p>';
        canvas = makeCanvas(area.querySelector(".play-field"), HEIGHT);
        ctx = canvas.getContext("2d");
        text = document.getElementById("circle-text");
        center = { x: canvas.width / 2, y: canvas.height / 2 };
        draw(null);

        canvas.onpointerdown = function (event) {
            if (timer) return;              // Ergebnis wird gerade angezeigt
            canvas.setPointerCapture(event.pointerId); // Maus auch ausserhalb weiter verfolgen
            drawing = true;
            points = [pointerPos(canvas, event)];
            text.textContent = "Keep drawing…";
            text.className = "hint";
            draw(null);
        };
        canvas.onpointermove = function (event) {
            if (!drawing) return;
            points.push(pointerPos(canvas, event));
            draw(null);
        };
        canvas.onpointerup = function () {
            if (!drawing) return;
            drawing = false;
            evaluate();
        };
    }

    function evaluate() {
        if (points.length < 20) {
            text.textContent = "That was too short. Draw a full circle.";
            return;
        }
        // Abstand jedes Punktes zur Mitte
        var radii = points.map(function (p) { return Math.hypot(p.x - center.x, p.y - center.y); });
        var mean = average(radii);
        if (mean < 50) {
            text.textContent = "Too small! Draw a bigger circle.";
            return;
        }
        // Wie weit ist man um die Mitte herumgekommen? (Summe der Winkelschritte)
        var turned = 0;
        for (var i = 1; i < points.length; i++) {
            var a1 = Math.atan2(points[i - 1].y - center.y, points[i - 1].x - center.x);
            var a2 = Math.atan2(points[i].y - center.y, points[i].x - center.x);
            var step = a2 - a1;
            if (step > Math.PI) step -= 2 * Math.PI;   // Sprung bei 180 Grad ausgleichen
            if (step < -Math.PI) step += 2 * Math.PI;
            turned += step;
        }
        if (Math.abs(turned) < 2 * Math.PI * 0.9) {
            text.textContent = "Not a full circle. Go all the way around the dot.";
            return;
        }

        // durchschnittliche Abweichung vom mittleren Radius, in Prozent
        var deviation = average(radii.map(function (r) { return Math.abs(r - mean); })) / mean;
        var score = Math.max(0, 100 - deviation * 300);
        draw(mean);
        text.textContent = score.toFixed(1) + " % perfect!";
        text.className = "hint " + (score >= 85 ? "good" : "bad");
        timer = setTimeout(function () {
            timer = null;
            finishTest(score, "Your circle was on average " + (deviation * 100).toFixed(1) +
                       " % away from a perfect circle (radius " + Math.round(mean) + " px).");
        }, 1800);
    }

    // idealRadius: wenn gesetzt, wird der perfekte Kreis zum Vergleich gezeichnet
    function draw(idealRadius) {
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (idealRadius) {
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = "#666666";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(center.x, center.y, idealRadius, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        ctx.beginPath();
        ctx.arc(center.x, center.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = "white";
        ctx.fill();

        if (points.length > 1) {
            ctx.strokeStyle = "#4fa3ff";
            ctx.lineWidth = 5;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            points.forEach(function (p) { ctx.lineTo(p.x, p.y); });
            ctx.stroke();
        }
    }

    registerTest({
        id: "circle",
        name: "Perfect Circle",
        icon: "⭕",
        description: "Draw a circle as round as you can.",
        better: "higher",
        format: function (v) { return v.toFixed(1) + " %"; },
        start: start,
        stop: function () { clearTimeout(timer); timer = null; }
    });
})();
