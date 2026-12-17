/*
 * Hier trägst du deine Facts ein. Die vier Einträge sind Beispiele.
 * Kopiere einen passenden Eintrag und ändere seine Werte.
 * Zwischen den Einträgen steht jeweils ein Komma.
 *
 * type:
 *   "timeline"   = Vorher/Nachher mit einer Jahreszahl
 *   "comparison" = Höher/Tiefer mit einem Vergleichswert
 *   "estimate"   = Eine Zahl schätzen
 *
 * question:    Der Text auf der Karte, auf Englisch.
 *              {reference} setzt den Vergleichswert direkt in den Text ein
 *              (bei timeline und comparison). Die separate Zahl entfällt dann.
 * reference:   Die angezeigte Vergleichszahl (bei estimate weglassen).
 * answer:      Die tatsächliche Zahl, ohne Anführungszeichen.
 * explanation: Ein kurzer Erklärungstext nach der Antwort (optional).
 * unit:        Die Einheit, zum Beispiel "minutes" (optional). Für Jahreszahlen: "year".
 *
 * Bei timeline und comparison müssen answer und reference verschieden sein.
 * Für Schätzfragen ist answer eine nicht negative Zahl.
 * Timeline verwendet timeline-Einträge, Numbers die beiden Zahlentypen.
 * Mixed mischt alle Einträge. Neue Facts werden automatisch berücksichtigt.
 */
const FACTS = [
    {
        type: "timeline",
        question: "The Founding of today's HKA, originally known as 'Großherzhogliche Badische Baugewerkschule', was in",
        reference: 1854,
        answer: 1878,
    },
    {
        type: "timeline",
        question: "Prof. Vogelsang first joined HKA in",
        reference: 2008,
        answer: 2001,
    },
    {
        type: "timeline",
        question: "The Thirty Years' War started in",
        reference: 1474,
        answer: 1618,
    },
    {
        type: "timeline",
        question: "Birth of Alan Turing",
        reference: 1932,
        answer: 1912,
    },
    {
        type: "timeline",
        question: "Fall of the Berlin Wall",
        reference: 1985,
        answer: 1989,
    },
    {
        type: "comparison",
        question: "Indonesia has roughly {reference} inhabitants in 2026.",
        reference: 220000000,
        answer: 288000000,
        unit: "squares",
    },
        {
        type: "comparison",
        question: "HKA had {reference} students in the Winter Semester 2024/25",
        reference: 6436,
        answer: 7107,
        unit: "squares",
    },
    {
        type: "estimate",
        question: "When was the chinese Ming-Dynasty founded?",
        answer: 1368,
        unit: "year",
    },
    {
        type: "estimate",
        question: "How many individual squares are on a classical chessboard?",
        answer: 64,
        unit: "squares",
    },
        {
        type: "estimate",
        question: "How many rhinos are roughly left in the wild?",
        answer: 26700,
        unit: "animals",
    }
];
