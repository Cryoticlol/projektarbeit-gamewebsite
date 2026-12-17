// Test 19: Peripheres Sehen
// In die Mitte schauen und auf den Punkt klicken. Dann blitzt am Rand kurz ein Feld auf.
// Danach anklicken, wo es war. Bei jedem Treffer wird das Aufblitzen kuerzer. 3 Leben.
// Ergebnis: kuerzeste Blitzdauer, die man noch richtig gesehen hat.

(function () {
    var SPOTS = 8;
    var LIVES = 3;
    var START_DURATION = 300;   // ms
    var MIN_DURATION = 17;      // ungefaehr ein Bild bei 60 Hz

    var state = "";      // "idle", "wait", "answer", "pause"
    var timers = [];
    var duration = START_DURATION;
    var best = null;
    var lives = LIVES;
    var flashIndex = 0;
    var field, centerDot, spots, infoText;

    function start(area) {
        clearAll();
        duration = START_DURATION;
        best = null;
        lives = LIVES;
        area.innerHTML =
            '<div class="game-info">Flash <b id="periph-duration"></b> ms · Lives <span id="periph-lives"></span></div>' +
            '<div class="periph-field"><button class="periph-center"></button></div>' +
            '<p class="hint" id="periph-info">Look at the center and click the dot. ' +
            'Something will flash near the edge.</p>';
        field = area.querySelector(".periph-field");
        centerDot = area.querySelector(".periph-center");
        infoText = document.getElementById("periph-info");

        // 8 Felder auf einer Ellipse um die Mitte verteilen
        spots = [];
        var rx = field.clientWidth * 0.42, ry = field.clientHeight * 0.38;
        for (var i = 0; i < SPOTS; i++) {
            var angle = i * 2 * Math.PI / SPOTS;
            var spot = document.createElement("button");
            spot.className = "periph-spot";
            spot.style.left = (field.clientWidth / 2 + Math.cos(angle) * rx) + "px";
            spot.style.top = (field.clientHeight / 2 + Math.sin(angle) * ry) + "px";
            spot.setAttribute("data-index", i);
            spot.onclick = function () { answer(Number(this.getAttribute("data-index"))); };
            field.appendChild(spot);
            spots.push(spot);
        }
        centerDot.onclick = onCenter;
        updateInfo();
        state = "idle";
    }

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }

    function updateInfo() {
        document.getElementById("periph-duration").textContent = duration;
        document.getElementById("periph-lives").textContent = "❤".repeat(lives) + "♡".repeat(LIVES - lives);
    }

    function onCenter() {
        if (state != "idle") return;
        state = "wait";
        infoText.textContent = "Keep looking at the center…";
        infoText.className = "hint";
        centerDot.classList.add("active");
        later(flash, 400 + Math.random() * 800);
    }

    function flash() {
        flashIndex = Math.floor(Math.random() * SPOTS);
        spots[flashIndex].classList.add("flash");
        later(function () {
            spots[flashIndex].classList.remove("flash");
            centerDot.classList.remove("active");
            state = "answer";
            infoText.textContent = "Where was it? Click the spot.";
        }, duration);
    }

    function answer(index) {
        if (state != "answer") return;
        state = "pause";
        if (index == flashIndex) {
            best = duration;
            duration = Math.max(MIN_DURATION, Math.round(duration * 0.8));
            spots[index].classList.add("right");
            infoText.textContent = "Correct! The next flash will be shorter.";
            infoText.className = "hint good";
        } else {
            lives--;
            spots[index].classList.add("wrong");
            spots[flashIndex].classList.add("right");
            infoText.textContent = "Wrong! It was the green one.";
            infoText.className = "hint bad";
        }
        updateInfo();
        later(function () {
            spots.forEach(function (s) { s.classList.remove("right", "wrong"); });
            if (lives == 0) {
                finishTest(best === null ? 1000 : best,
                    best === null ? "You did not catch any flash." :
                    "You still saw a flash that lasted only " + best + " ms.");
            } else {
                state = "idle";
                infoText.textContent = "Click the center dot for the next flash.";
                infoText.className = "hint";
            }
        }, 1000);
    }

    registerTest({
        id: "peripheral",
        name: "Side Vision",
        icon: "👁️",
        description: "Spot a quick flash out of the corner of your eye.",
        better: "lower",
        format: function (v) { return Math.round(v) + " ms"; },
        start: start,
        stop: clearAll
    });
})();
