const modeSelect = document.getElementById("game-mode");
const questionContent = document.getElementById("question-content");
const questionKind = document.getElementById("question-kind");
const questionProgress = document.getElementById("question-progress");
const questionTitle = document.getElementById("question-title");
const referenceNumber = document.getElementById("reference-number");
const answerChoices = document.getElementById("answer-choices");
const answerButtons = Array.from(document.querySelectorAll("[data-answer]"));
const estimateForm = document.getElementById("estimate-form");
const estimateInput = document.getElementById("estimate-input");
const estimateUnit = document.getElementById("estimate-unit");
const checkEstimate = document.getElementById("check-estimate");
const feedback = document.getElementById("feedback");
const feedbackTitle = document.getElementById("feedback-title");
const feedbackText = document.getElementById("feedback-text");
const estimateResult = document.getElementById("estimate-result");
const estimateCloseness = document.getElementById("estimate-closeness");
const estimateMeter = document.getElementById("estimate-meter");
const nextButton = document.getElementById("next-question");
const emptyState = document.getElementById("empty-state");
const roundComplete = document.getElementById("round-complete");
const playAgain = document.getElementById("play-again");
const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 20 });

let questions = [];
let questionIndex = 0;
let answered = false;

function formatFactNumber(value, fact) {
    const isYear = fact.type === "timeline" || fact.unit === "year";
    return isYear ? String(value) : numberFormat.format(value);
}

function formatEstimateOffset(guess, fact) {
    const difference = Number(Math.abs(guess - fact.answer).toPrecision(15));
    const pluralUnit = fact.unit === "year" ? "years" : fact.unit;
    const singularUnits = { years: "year", squares: "square", animals: "animal", people: "person", minutes: "minute" };
    const unit = difference === 1 && Object.hasOwn(singularUnits, pluralUnit) ? singularUnits[pluralUnit] : pluralUnit;
    return `${numberFormat.format(difference)}${unit ? ` ${unit}` : ""}`;
}

// Fehlerhafte Facts überspringen, damit die übrigen Fragen spielbar bleiben.
function isValidFact(fact) {
    if (!fact || typeof fact.question !== "string" || !fact.question.trim()) return false;
    if (!Number.isFinite(fact.answer)) return false;
    if (fact.type === "estimate") return fact.answer >= 0;
    if (fact.type !== "timeline" && fact.type !== "comparison") return false;
    return Number.isFinite(fact.reference) && fact.answer !== fact.reference;
}

const availableFacts = FACTS.filter(isValidFact);
if (availableFacts.length !== FACTS.length) {
    console.warn("FactCheck skipped invalid entries in facts.js. Check their type, question, answer and reference.");
}

function startRound() {
    questions = availableFacts.filter((fact) => {
        if (modeSelect.value === "timeline") return fact.type === "timeline";
        if (modeSelect.value === "numbers") return fact.type !== "timeline";
        return true;
    });

    if (modeSelect.value === "mixed") {
        for (let index = questions.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [questions[index], questions[randomIndex]] = [questions[randomIndex], questions[index]];
        }
    }

    questionIndex = 0;
    showQuestion();
}

function showQuestion() {
    answered = false;
    feedback.hidden = true;
    feedbackTitle.textContent = "";
    feedbackText.textContent = "";
    estimateResult.hidden = true;
    estimateResult.removeAttribute("data-rating");
    estimateCloseness.textContent = "";
    estimateMeter.value = 0;
    estimateMeter.removeAttribute("aria-valuetext");
    emptyState.hidden = true;
    roundComplete.hidden = true;
    questionContent.hidden = true;

    if (questions.length === 0) {
        emptyState.hidden = false;
        return;
    }

    if (questionIndex === questions.length) {
        roundComplete.hidden = false;
        return;
    }

    const fact = questions[questionIndex];
    const isEstimate = fact.type === "estimate";
    const hasInlineReference = !isEstimate && fact.question.includes("{reference}");
    const reference = isEstimate ? "" : formatFactNumber(fact.reference, fact);
    questionContent.hidden = false;
    questionTitle.textContent = hasInlineReference
        ? fact.question.replaceAll("{reference}", reference)
        : fact.question;
    questionProgress.textContent = `Question ${questionIndex + 1} of ${questions.length}`;
    referenceNumber.hidden = isEstimate || hasInlineReference;
    referenceNumber.textContent = hasInlineReference ? "" : reference;
    answerChoices.hidden = isEstimate;
    estimateForm.hidden = !isEstimate;
    estimateInput.value = "";
    estimateInput.disabled = false;
    estimateUnit.textContent = fact.unit || "";
    checkEstimate.disabled = false;

    questionKind.hidden = fact.type === "comparison";
    if (isEstimate) {
        questionKind.textContent = "Your estimate";
    } else {
        questionKind.textContent = fact.type === "timeline" ? "Before or after?" : "";
    }

    const labels = fact.type === "timeline" ? ["Before", "After"] : ["Lower", "Higher"];
    answerButtons.forEach((button, index) => {
        button.textContent = labels[index];
        button.disabled = false;
        button.classList.remove("is-correct", "is-incorrect");
    });

    nextButton.textContent = questionIndex === questions.length - 1 ? "Finish round" : "Next question";
}

function showFeedback(title, text) {
    answered = true;
    answerButtons.forEach((button) => {
        button.disabled = true;
    });
    estimateInput.disabled = true;
    checkEstimate.disabled = true;
    feedbackTitle.textContent = title;
    feedbackText.textContent = text;
    feedback.hidden = false;
}

function handleChoice(selectedIndex) {
    if (answered || !questions[questionIndex]) return;

    const fact = questions[questionIndex];
    const correctIndex = fact.answer < fact.reference ? 0 : 1;
    answerButtons[correctIndex].classList.add("is-correct");
    const isCorrect = selectedIndex === correctIndex;
    if (!isCorrect) answerButtons[selectedIndex].classList.add("is-incorrect");

    const unit = fact.unit && fact.unit !== "year" ? ` ${fact.unit}` : "";
    const explanation = fact.explanation || `The answer is ${formatFactNumber(fact.answer, fact)}${unit}.`;
    showFeedback(isCorrect ? "Correct!" : "Not quite.", explanation);
}

function getEstimateFeedback(guess, answer) {
    const difference = Math.abs(guess - answer);
    // Bei einer Antwort von 0 gibt es keinen relativen Toleranzbereich.
    const relativeError = answer === 0 ? (difference === 0 ? 0 : Infinity) : difference / answer;
    const tolerance = Number.EPSILON * 4;
    let title = "Not quite.";
    let rating = "off";

    if (difference === 0) {
        title = "Perfect!";
        rating = "perfect";
    } else if (relativeError <= 0.1 + tolerance) {
        title = "Very close!";
        rating = "close";
    } else if (relativeError <= 0.25 + tolerance) {
        title = "Good guess!";
        rating = "good";
    }

    // 100 % bleibt einem exakten Treffer vorbehalten.
    const closeness = difference === 0 ? 100 : Math.max(0, Math.min(99, Math.floor((1 - relativeError + tolerance) * 100)));
    return { title, rating, closeness };
}

function handleEstimate(event) {
    event.preventDefault();
    if (answered || !questions[questionIndex]) return;

    const guess = estimateInput.valueAsNumber;
    if (!Number.isFinite(guess) || guess < 0) return;

    const fact = questions[questionIndex];
    const unit = fact.unit && fact.unit !== "year" ? ` ${fact.unit}` : "";
    const result = getEstimateFeedback(guess, fact.answer);
    let text = `The correct answer is ${formatFactNumber(fact.answer, fact)}${unit}.`;
    if (guess !== fact.answer) text += ` Your estimate was ${formatEstimateOffset(guess, fact)} off.`;
    if (fact.explanation) text += ` ${fact.explanation}`;
    showFeedback(result.title, text);
    estimateCloseness.textContent = `${result.closeness}%`;
    estimateMeter.value = result.closeness;
    estimateMeter.setAttribute("aria-valuetext", `${result.closeness}% close to the correct answer. ${result.title}`);
    estimateResult.dataset.rating = result.rating;
    estimateResult.hidden = false;
}

modeSelect.addEventListener("change", startRound);
answerButtons.forEach((button, index) => {
    button.addEventListener("click", () => handleChoice(index));
});
estimateForm.addEventListener("submit", handleEstimate);
nextButton.addEventListener("click", () => {
    if (!answered) return;
    questionIndex++;
    showQuestion();
});
playAgain.addEventListener("click", startRound);

startRound();
