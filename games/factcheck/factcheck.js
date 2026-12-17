const modeSelect = document.getElementById("game-mode");
const topicSelect = document.getElementById("game-topic");
const quizCard = document.querySelector(".fact-card");
const loadingState = document.getElementById("loading-state");
const dataMessage = document.getElementById("data-message");
const retryLoading = document.getElementById("retry-loading");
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
const factSource = document.getElementById("fact-source");
const nextButton = document.getElementById("next-question");
const emptyState = document.getElementById("empty-state");
const roundComplete = document.getElementById("round-complete");
const playAgain = document.getElementById("play-again");
const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 20 });

let questions = [];
let questionIndex = 0;
let answered = false;
let roundRequest = 0;
let isLoading = false;
const seenBySelection = new Map();
let seenQuestions = new Set();

// Fehlerhafte Facts überspringen, damit die übrigen Fragen spielbar bleiben.
function isValidFact(fact) {
    if (!fact || typeof fact.question !== "string" || !fact.question.trim()) return false;
    if (!["films", "history", "geography"].includes(fact.topic)) return false;
    if (!Number.isFinite(fact.answer)) return false;
    if (["number", "estimate"].includes(fact.type)) return fact.answer >= 0;
    if (fact.type === "timeline") {
        return Number.isInteger(fact.answer) && fact.answer > 0
            && (fact.reference === undefined || Number.isFinite(fact.reference) && fact.answer !== fact.reference);
    }
    return fact.type === "comparison" && fact.answer >= 0
        && Number.isFinite(fact.reference) && fact.answer !== fact.reference;
}

const availableFacts = FACTS.filter(isValidFact).map((fact, index) => ({ ...fact, id: fact.id || `local-${index}` }));
if (availableFacts.length !== FACTS.length) {
    console.warn("FactCheck skipped invalid entries in facts.js. Check their topic, type, question, answer and reference.");
}

async function startRound(force = false) {
    const requestId = ++roundRequest;
    const topic = topicSelect.value;
    const mode = modeSelect.value;
    const selection = `${topic}-${mode}`;
    if (!seenBySelection.has(selection)) seenBySelection.set(selection, new Set());
    const previousQuestions = seenBySelection.get(selection);
    isLoading = true;
    answered = false;
    questions = [];
    loadingState.hidden = false;
    questionContent.hidden = true;
    roundComplete.hidden = true;
    emptyState.hidden = true;
    feedback.hidden = true;
    retryLoading.hidden = true;
    dataMessage.textContent = "";
    quizCard.setAttribute("aria-busy", "true");

    let result;
    try {
        result = await WikidataFacts.load(topic, force);
        const unseen = result.records.filter((fact) => WikidataFacts.matchesMode(fact, mode)
            && !previousQuestions.has(fact.id));
        if (requestId === roundRequest && !force && !result.failed.length
            && previousQuestions.size > 0 && unseen.length < 10) {
            result = await WikidataFacts.load(topic, true);
        }
    } catch {
        result = { records: [], failed: topic === "all" ? ["films", "history", "geography"] : [topic] };
    }
    // Eine ältere Antwort darf die neu gewählte Kategorie nicht überschreiben.
    if (requestId !== roundRequest) return;

    const savedFacts = availableFacts.filter((fact) => topic === "all" || fact.topic === topic);
    // Live-Einträge stehen zuerst, damit veraltete Offline-Kopien sie nicht ersetzen.
    const liveIds = new Set(result.records.map((fact) => fact.id));
    const pool = result.records.concat(savedFacts.filter((fact) => !liveIds.has(fact.id)));
    seenQuestions = previousQuestions;
    questions = WikidataFacts.createRound(pool, mode, seenQuestions);

    questionIndex = 0;
    isLoading = false;
    loadingState.hidden = true;
    quizCard.setAttribute("aria-busy", "false");
    const hasMissingTopics = result.failed.length > 0;
    const requestedCount = topic === "all" ? 3 : 1;
    dataMessage.textContent = !hasMissingTopics ? "Wikidata and saved facts"
        : result.failed.length === requestedCount ? "Wikidata is unavailable. Playing saved questions."
        : "Some Wikidata topics are unavailable. Using saved questions where needed.";
    retryLoading.hidden = !hasMissingTopics;
    showQuestion();
}

function showQuestion() {
    answered = false;
    feedback.hidden = true;
    feedbackTitle.textContent = "";
    feedbackText.textContent = "";
    factSource.hidden = true;
    factSource.removeAttribute("href");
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
    seenQuestions.add(fact.id);
    const isEstimate = fact.type === "estimate";
    questionContent.hidden = false;
    questionTitle.textContent = fact.question;
    questionProgress.textContent = `Question ${questionIndex + 1} of ${questions.length}`;
    referenceNumber.hidden = isEstimate;
    referenceNumber.textContent = "";
    if (!isEstimate) {
        referenceNumber.textContent = fact.type === "timeline" ? String(fact.reference) : numberFormat.format(fact.reference);
        if (fact.type === "comparison" && fact.unit) referenceNumber.textContent += ` ${fact.unit}`;
    }
    answerChoices.hidden = isEstimate;
    estimateForm.hidden = !isEstimate;
    estimateInput.value = "";
    estimateInput.disabled = false;
    estimateUnit.textContent = fact.unit || "";
    checkEstimate.disabled = false;

    if (isEstimate) {
        questionKind.textContent = "Your estimate";
    } else {
        questionKind.textContent = fact.type === "timeline" ? "Before or after?" : "Higher or lower?";
    }
    const topicLabels = { films: "Films", history: "History", geography: "Geography" };
    questionKind.textContent = `${topicLabels[fact.topic]} · ${questionKind.textContent}`;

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
    const fact = questions[questionIndex];
    try {
        const source = new URL(fact.source);
        if (source.protocol === "https:") {
            factSource.href = source.href;
            factSource.textContent = source.hostname === "www.wikidata.org" ? "Source on Wikidata" : "View source";
            factSource.hidden = false;
        }
    } catch {
        // Eigene Fragen können ohne Quellenlink angelegt werden.
    }
    feedback.hidden = false;
}

function handleChoice(selectedIndex) {
    if (answered || isLoading || !questions[questionIndex]) return;

    const fact = questions[questionIndex];
    const correctIndex = fact.answer < fact.reference ? 0 : 1;
    answerButtons[correctIndex].classList.add("is-correct");
    const isCorrect = selectedIndex === correctIndex;
    if (!isCorrect) answerButtons[selectedIndex].classList.add("is-incorrect");

    const unit = fact.unit ? ` ${fact.unit}` : "";
    const explanation = fact.explanation || `The answer is ${numberFormat.format(fact.answer)}${unit}.`;
    showFeedback(isCorrect ? "Correct!" : "Not quite.", explanation);
}

function handleEstimate(event) {
    event.preventDefault();
    if (answered || isLoading || !questions[questionIndex]) return;

    const guess = estimateInput.valueAsNumber;
    if (!Number.isFinite(guess) || guess < 0) return;

    const fact = questions[questionIndex];
    const unit = fact.unit ? ` ${fact.unit}` : "";
    const title = guess === fact.answer ? "Exactly right!" : `Answer ${numberFormat.format(fact.answer)}${unit}`;
    let text = `Your estimate was ${numberFormat.format(guess)}${unit}.`;
    if (fact.explanation) text += ` ${fact.explanation}`;
    showFeedback(title, text);
}

modeSelect.addEventListener("change", () => startRound());
topicSelect.addEventListener("change", () => startRound());
retryLoading.addEventListener("click", () => startRound(true));
answerButtons.forEach((button, index) => {
    button.addEventListener("click", () => handleChoice(index));
});
estimateForm.addEventListener("submit", handleEstimate);
nextButton.addEventListener("click", () => {
    if (!answered || isLoading) return;
    questionIndex++;
    showQuestion();
});
playAgain.addEventListener("click", () => startRound());

startRound();
