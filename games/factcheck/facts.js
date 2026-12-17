/*
 * Eigene Facts und Offline-Ersatzfragen. Wikidata-Fragen werden zusätzlich geladen.
 * Kopiere einen passenden Eintrag und ändere seine Werte.
 * Zwischen den Einträgen steht jeweils ein Komma.
 *
 * type:
 *   "timeline"   = Vorher/Nachher mit einer Jahreszahl
 *   "comparison" = Höher/Tiefer mit einem Vergleichswert
 *   "estimate"   = Eine Zahl schätzen
 *   "number"     = Automatisch als Vergleichs- oder Schätzfrage verwenden
 *
 * topic:       "films", "history" oder "geography" (Pflichtfeld).
 * question:    Der Text auf der Karte, auf Englisch.
 * reference:   Vergleichszahl; bei timeline optional, bei comparison nötig.
 * answer:      Die tatsächliche Zahl, ohne Anführungszeichen.
 * explanation: Ein kurzer Erklärungstext nach der Antwort (optional).
 * unit:        Die Einheit, zum Beispiel "minutes" (optional).
 * entityId:    Wikidata-ID, falls bekannt. Verhindert doppelte Einträge pro Runde.
 * source:      Quellenlink (optional, nur HTTPS).
 * id:          Optionale eindeutige ID. Bei eigenen Facts kannst du sie weglassen.
 *              Gleiche IDs werden beim Laden durch den Live-Eintrag ersetzt.
 *
 * answer und reference müssen verschieden sein. Ohne reference wird bei
 * timeline ein Vergleichsjahr erzeugt. Zahlenantworten dürfen nicht negativ sein.
 * Neue eigene Facts werden im passenden Thema zusätzlich berücksichtigt.
 * Die thematische Richtigkeit eigener Einträge prüfst du selbst.
 */
const FACTS = [
    {
        topic: "history",
        type: "timeline",
        question: "The fall of the Berlin Wall",
        reference: 1987,
        answer: 1989,
        explanation: "The Berlin Wall fell in 1989."
    },
    {
        topic: "history",
        type: "timeline",
        question: "The first Moon landing",
        reference: 1970,
        answer: 1969,
        explanation: "Apollo 11 landed on the Moon in 1969."
    },
    {
        id: "Q362-date",
        topic: "history",
        entityId: "Q362",
        source: "https://www.wikidata.org/wiki/Q362",
        type: "timeline",
        question: "Start of World War II",
        answer: 1939,
        explanation: "World War II began in 1939."
    },
    {
        id: "Q362-years",
        topic: "history",
        entityId: "Q362",
        source: "https://www.wikidata.org/wiki/Q362",
        type: "number",
        question: "Years between the start and end years of World War II",
        answer: 6,
        unit: "years",
        explanation: "The start year is 1939 and the end year is 1945, a difference of 6 years."
    },
    {
        id: "Q83495-release",
        topic: "films",
        entityId: "Q83495",
        source: "https://www.wikidata.org/wiki/Q83495",
        type: "timeline",
        question: "First release of “The Matrix” (the Wachowskis)",
        answer: 1999,
        explanation: "The Matrix was first released in 1999."
    },
    {
        id: "Q83495-runtime",
        topic: "films",
        entityId: "Q83495",
        source: "https://www.wikidata.org/wiki/Q83495",
        type: "number",
        question: "Running time of “The Matrix” (the Wachowskis)",
        answer: 136,
        unit: "minutes",
        explanation: "Wikidata lists a running time of 136 minutes."
    },
    {
        id: "Q513-ascent",
        topic: "geography",
        entityId: "Q513",
        source: "https://www.wikidata.org/wiki/Q513",
        type: "timeline",
        question: "First recorded ascent of Mount Everest",
        answer: 1953,
        explanation: "The first recorded ascent of Mount Everest was in 1953."
    },
    {
        id: "Q513-elevation",
        topic: "geography",
        entityId: "Q513",
        source: "https://www.wikidata.org/wiki/Q513",
        type: "number",
        question: "Elevation of Mount Everest, rounded to the nearest metre",
        answer: 8849,
        unit: "metres",
        explanation: "The recorded elevation is 8,848.86 metres, rounded here to 8,849 metres."
    }
];
