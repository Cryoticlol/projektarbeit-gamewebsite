// Human Benchmark - Uebersicht und gemeinsame Funktionen fuer alle Tests.
// Jeder Test liegt in einer eigenen Datei (reaction.js, color.js, aim.js)
// und meldet sich mit registerTest({...}) hier an.

var TESTS = [];          // alle fertigen Tests
var currentTest = null;  // der Test, der gerade offen ist

// Ideen fuer weitere Tests, die noch nicht umgesetzt sind.
// Beispiel: { icon: "⌨️", name: "Typing Speed", description: "Type a sentence fast." }
var COMING_SOON = [];

// Ein Test meldet sich an. Ein Test ist ein Objekt mit:
// id, name, icon, description, better ("lower" oder "higher"),
// format(score) -> Text, start(area) und stop()
function registerTest(test) {
    TESTS.push(test);
}

// ---------- Bestwerte im Browser speichern (localStorage) ----------

function loadBest(test) {
    try {
        var value = localStorage.getItem("hb-best-" + test.id);
        return value === null ? null : Number(value);
    } catch (e) {
        return null; // z.B. wenn der Browser Speichern verbietet
    }
}

// speichert den Wert, wenn er besser ist; gibt true zurueck bei neuem Rekord
function saveBest(test, score) {
    var best = loadBest(test);
    var isBetter = best === null ||
        (test.better == "lower" ? score < best : score > best);
    if (isBetter) {
        try { localStorage.setItem("hb-best-" + test.id, score); } catch (e) {}
    }
    return isBetter;
}

function bestText(test) {
    var best = loadBest(test);
    return best === null ? "–" : test.format(best);
}

// ---------- Hilfsfunktionen fuer mehrere Tests ----------

// Durchschnitt einer Liste von Zahlen
function average(list) {
    if (list.length == 0) return 0;
    return list.reduce(function (a, b) { return a + b; }, 0) / list.length;
}

// Zeichenflaeche (canvas), so breit wie das Element, in das sie kommt
function makeCanvas(parent, height) {
    var canvas = document.createElement("canvas");
    canvas.className = "play-canvas";
    canvas.width = parent.clientWidth;
    canvas.height = height;
    parent.appendChild(canvas);
    return canvas;
}

// Mausposition innerhalb der Zeichenflaeche in Pixeln
function pointerPos(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

// Zielscheibe mit roten und weissen Ringen zeichnen
function drawTarget(ctx, x, y, radius) {
    var colors = ["#ff5252", "white", "#ff5252", "white", "#ff5252"];
    for (var i = 0; i < colors.length; i++) {
        ctx.beginPath();
        ctx.arc(x, y, radius * (1 - i / colors.length), 0, 2 * Math.PI);
        ctx.fillStyle = colors[i];
        ctx.fill();
    }
}

// ---------- Uebersicht ----------

function renderHub() {
    var grid = document.getElementById("test-grid");
    grid.innerHTML = "";

    TESTS.forEach(function (test) {
        var card = document.createElement("button");
        card.className = "test-card";
        card.innerHTML =
            '<span class="icon">' + test.icon + '</span>' +
            '<span class="name">' + test.name + '</span>' +
            '<span class="description">' + test.description + '</span>' +
            '<span class="card-best">Best: ' + bestText(test) + '</span>';
        card.onclick = function () { openTest(test); };
        grid.appendChild(card);
    });

    COMING_SOON.forEach(function (idea) {
        var card = document.createElement("div");
        card.className = "test-card soon";
        card.innerHTML =
            '<span class="icon">' + idea.icon + '</span>' +
            '<span class="name">' + idea.name + '</span>' +
            '<span class="description">' + idea.description + '</span>' +
            '<span class="card-best">Coming soon</span>';
        grid.appendChild(card);
    });
}

function openTest(test) {
    currentTest = test;
    document.getElementById("hub").hidden = true;
    document.getElementById("test-view").hidden = false;
    document.getElementById("test-title").textContent = test.name;
    document.getElementById("test-best").textContent = bestText(test);
    test.start(document.getElementById("test-area"));
}

function showHub() {
    if (currentTest) currentTest.stop(); // laufende Timer beenden
    currentTest = null;
    document.getElementById("test-area").innerHTML = "";
    document.getElementById("test-view").hidden = true;
    document.getElementById("hub").hidden = false;
    renderHub(); // Bestwerte aktualisieren
}

// ---------- Ergebnis-Bildschirm (fuer alle Tests gleich) ----------

function finishTest(score, details) {
    var test = currentTest;
    var newBest = saveBest(test, score);
    document.getElementById("test-best").textContent = bestText(test);

    var area = document.getElementById("test-area");
    area.innerHTML =
        '<div class="result">' +
            '<div class="result-label">Your result</div>' +
            '<div class="result-score">' + test.format(score) + '</div>' +
            (newBest ? '<div class="new-best">New personal best!</div>' : '') +
            '<div class="result-details">' + (details || "") + '</div>' +
            '<div class="result-buttons">' +
                '<button class="big-button" id="try-again">Try again</button>' +
                '<button class="big-button secondary" id="to-hub">All tests</button>' +
            '</div>' +
        '</div>';
    document.getElementById("try-again").onclick = function () { test.start(area); };
    document.getElementById("to-hub").onclick = showHub;
}

// Wird ausgefuehrt, wenn alle Skripte geladen sind
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("back-to-hub").onclick = showHub;
    renderHub();
});
