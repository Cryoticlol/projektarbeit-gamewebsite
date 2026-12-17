// Test 20: Regelwechsel (Task Switching, aus der Psychologie)
// Eine Form erscheint: Kreis oder Quadrat, blau oder orange.
// Regel COLOR: blau -> links, orange -> rechts.
// Regel SHAPE: Kreis -> links, Quadrat -> rechts.
// Die Regel wechselt zufaellig. 20 Runden. Ergebnis: Zeit + 500 ms Strafe pro Fehler.

(function () {
    var ROUNDS = 20;
    var PENALTY = 500;

    var round = 0, mistakes = 0;
    var times = [], repeatTimes = [], switchTimes = [];
    var rule = "";           // "COLOR" oder "SHAPE"
    var switched = false;    // hat die Regel gerade gewechselt?
    var correct = "";
    var active = false;
    var startTime = 0;
    var timer = null;
    var ruleText, shape, infoText;

    function start(area) {
        stop();
        round = 0; mistakes = 0;
        times = []; repeatTimes = []; switchTimes = [];
        rule = "";
        area.innerHTML =
            '<div class="game-info">Round <b id="switch-round">1</b> / ' + ROUNDS +
            ' · Mistakes <b id="switch-mistakes">0</b></div>' +
            '<div class="switch-box"><div class="switch-rule"></div><div class="switch-shape"></div></div>' +
            '<div class="answer-buttons">' +
                '<button class="answer-button" id="switch-left">← Blue / Circle</button>' +
                '<button class="answer-button" id="switch-right">Orange / Square →</button>' +
            '</div>' +
            '<p class="hint" id="switch-info">Follow the rule on top: <b>COLOR</b> means blue ← / orange →, ' +
            '<b>SHAPE</b> means circle ← / square →. Arrow keys work too.</p>';
        ruleText = area.querySelector(".switch-rule");
        shape = area.querySelector(".switch-shape");
        infoText = document.getElementById("switch-info");
        document.getElementById("switch-left").onclick = function () { answer("left"); };
        document.getElementById("switch-right").onclick = function () { answer("right"); };
        document.addEventListener("keydown", onKey);
        timer = setTimeout(nextRound, 1000);
    }

    function onKey(event) {
        if (event.key == "ArrowLeft")  { event.preventDefault(); answer("left"); }
        if (event.key == "ArrowRight") { event.preventDefault(); answer("right"); }
    }

    function nextRound() {
        round++;
        document.getElementById("switch-round").textContent = round;

        // erste Runde zufaellig, danach wechselt die Regel mit 40 % Wahrscheinlichkeit
        var newRule = rule;
        if (rule == "" || Math.random() < 0.4) newRule = Math.random() < 0.5 ? "COLOR" : "SHAPE";
        switched = rule != "" && newRule != rule;
        rule = newRule;

        var isBlue = Math.random() < 0.5;
        var isCircle = Math.random() < 0.5;
        if (rule == "COLOR") correct = isBlue ? "left" : "right";
        else correct = isCircle ? "left" : "right";

        ruleText.textContent = rule;
        ruleText.className = "switch-rule " + rule.toLowerCase();
        shape.className = "switch-shape " + (isCircle ? "circle " : "square ") + (isBlue ? "blue" : "orange");
        active = true;
        startTime = performance.now();
    }

    function answer(direction) {
        if (!active) return;
        active = false;
        var time = performance.now() - startTime;
        times.push(time);
        if (round > 1) (switched ? switchTimes : repeatTimes).push(time);

        if (direction == correct) {
            infoText.textContent = "Correct!";
            infoText.className = "hint good";
        } else {
            mistakes++;
            document.getElementById("switch-mistakes").textContent = mistakes;
            infoText.textContent = "Wrong! The rule was " + rule + ".";
            infoText.className = "hint bad";
        }
        shape.className = "switch-shape";

        if (round == ROUNDS) {
            document.removeEventListener("keydown", onKey);
            timer = setTimeout(function () {
                finishTest(average(times) + mistakes * PENALTY,
                    "Same rule: " + Math.round(average(repeatTimes)) + " ms · " +
                    "After a rule change: " + Math.round(average(switchTimes)) + " ms · " +
                    mistakes + (mistakes == 1 ? " mistake" : " mistakes") + " (+" + PENALTY + " ms each)");
            }, 400);
        } else {
            timer = setTimeout(nextRound, 300);
        }
    }

    function stop() {
        clearTimeout(timer);
        document.removeEventListener("keydown", onKey);
    }

    registerTest({
        id: "switching",
        name: "Rule Switch",
        icon: "🔀",
        description: "Sort by color or by shape. The rule keeps changing.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: stop
    });
})();
