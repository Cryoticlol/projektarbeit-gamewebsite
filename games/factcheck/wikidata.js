// Wikidata liefert die Fakten. Feste Klassen und Vorlagen bestimmen das Thema.
const WikidataFacts = (() => {
    const endpoint = "https://query-next.wikidata.org/sparql";
    const cacheLifetime = 6 * 60 * 60 * 1000;
    const cachePrefix = "factcheck-wikidata-v2-";
    const memoryCache = new Map();
    const pendingRequests = new Map();
    const numberFormat = new Intl.NumberFormat("en");
    const currentYear = new Date().getUTCFullYear();
    let nextRequestAt = 0;
    const prefixes = `
        PREFIX wd: <http://www.wikidata.org/entity/>
        PREFIX wdt: <http://www.wikidata.org/prop/direct/>
        PREFIX p: <http://www.wikidata.org/prop/>
        PREFIX ps: <http://www.wikidata.org/prop/statement/>
        PREFIX psv: <http://www.wikidata.org/prop/statement/value/>
        PREFIX pqv: <http://www.wikidata.org/prop/qualifier/value/>
        PREFIX wikibase: <http://wikiba.se/ontology#>
        PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
        PREFIX schema: <http://schema.org/>`;

    const topics = {
        films: {
            classes: "?item wdt:P31 wd:Q11424 .",
            properties: [["release", "P577", "date"], ["runtime", "P2047", "quantity"]],
            kinds: ["release", "runtime"],
            minYear: 1880,
            extra: "",
            build: filmRecords
        },
        history: {
            classes: "{ ?item wdt:P31/wdt:P279* wd:Q198 . } UNION { ?item wdt:P31/wdt:P279* wd:Q178561 . }",
            properties: [["start", "P580", "date"], ["end", "P582", "date"], ["point", "P585", "date"]],
            kinds: ["start", "end", "point"],
            minYear: 1000,
            extra: "",
            build: historyRecords
        },
        geography: {
            classes: "?item wdt:P31/wdt:P279* wd:Q8502; wdt:P17 []; wdt:P625 [] .",
            properties: [["elevation", "P2044", "quantity"]],
            kinds: ["elevation", "ascent"],
            minYear: 1600,
            extra: `UNION {
                ?item p:P793 ?ascentStatement .
                ?ascentStatement a wikibase:BestRank;
                    ps:P793 wd:Q1194369;
                    pqv:P585 ?node .
                ${dateFields()}
                BIND("ascent" AS ?kind)
            }`,
            build: geographyRecords
        }
    };

    function candidateQuery(topic, page) {
        const config = topics[topic];
        return `${prefixes}
            SELECT DISTINCT ?item ?article ?links WHERE {
                ${config.classes}
                ?item wikibase:sitelinks ?links .
                FILTER(?links >= 20)
                ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/> .
                FILTER NOT EXISTS { ?item wdt:P1441 [] }
                FILTER NOT EXISTS { ?item wdt:P1080 [] }
            }
            ORDER BY DESC(?links) ?item
            LIMIT 80 OFFSET ${page * 80}`;
    }

    function dateFields() {
        return `?node wikibase:timeValue ?value;
            wikibase:timePrecision ?precision;
            wikibase:timeCalendarModel ?calendar .
            FILTER(?precision >= 9 && ?calendar = wd:Q1985727 && ?value <= NOW())`;
    }

    function detailQuery(topic, ids) {
        const config = topics[topic];
        const branches = config.properties.map(([kind, property, type]) => `{
            ?item p:${property} ?statement .
            ?statement a wikibase:BestRank; psv:${property} ?node .
            ${type === "date" ? dateFields() : `
                ?node wikibase:quantityAmount ?value; wikibase:quantityUnit ?unit .
                FILTER(?unit = wd:${kind === "runtime" ? "Q7727" : "Q11573"})`}
            BIND("${kind}" AS ?kind)
        }`).join(" UNION ");
        return `${prefixes}
            SELECT ?item ?label ?kind ?value ?unit ?precision ?calendar ?directorLabel WHERE {
                VALUES ?item { ${ids.map((id) => "wd:" + id).join(" ")} }
                { ${branches} ${config.extra} }
                OPTIONAL { ?item rdfs:label ?englishLabel FILTER(LANG(?englishLabel) = "en") }
                OPTIONAL { ?item rdfs:label ?sharedLabel FILTER(LANG(?sharedLabel) = "mul") }
                BIND(COALESCE(?englishLabel, ?sharedLabel) AS ?label)
                ${topic === "films" ? `OPTIONAL {
                    ?item wdt:P57 ?director .
                    OPTIONAL { ?director rdfs:label ?directorEnglish FILTER(LANG(?directorEnglish) = "en") }
                    OPTIONAL { ?director rdfs:label ?directorShared FILTER(LANG(?directorShared) = "mul") }
                    BIND(COALESCE(?directorEnglish, ?directorShared) AS ?directorLabel)
                }` : ""}
            }
            LIMIT 2400`;
    }

    function readValue(row, topic) {
        const kind = row.kind?.value;
        if (!topics[topic].kinds.includes(kind)) return null;

        if (kind === "runtime" || kind === "elevation") {
            const requiredUnit = kind === "runtime" ? "Q7727" : "Q11573";
            if (!row.unit?.value.endsWith("/" + requiredUnit)) return null;
            const value = Number(row.value?.value);
            const maximum = kind === "runtime" ? 600 : 9000;
            return Number.isFinite(value) && value > 0 && value <= maximum ? value : null;
        }

        const precision = Number(row.precision?.value);
        if (!Number.isFinite(precision) || precision < 9 || !row.calendar?.value.endsWith("/Q1985727")) return null;
        const match = row.value?.value.match(/^\+?(\d{4,})-/);
        if (!match) return null;
        const year = Number(match[1]);
        return year >= topics[topic].minYear && year <= currentYear ? year : null;
    }

    function parseRows(rows, topic, candidates) {
        const items = new Map();
        for (const row of rows) {
            if (!row || typeof row !== "object") continue;
            const id = row.item?.value.match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/)?.[1];
            const label = row.label?.value?.trim();
            const value = readValue(row, topic);
            if (!id || !label || /^Q\d+$/.test(label) || label.length > 180 || value === null) continue;
            if (!candidates.has(id)) continue;

            if (!items.has(id)) {
                items.set(id, {
                    id, label, topic,
                    source: `https://www.wikidata.org/wiki/${id}`,
                    directors: new Set(),
                    values: Object.fromEntries(topics[topic].kinds.map((kind) => [kind, new Set()]))
                });
            }
            const item = items.get(id);
            item.values[row.kind.value].add(value);
            if (row.directorLabel?.value) item.directors.add(row.directorLabel.value);
        }
        return Array.from(items.values()).flatMap(topics[topic].build);
    }

    function record(item, kind, fields) {
        return {
            id: `${item.id}-${kind}`,
            entityId: item.id,
            topic: item.topic,
            source: item.source,
            ...fields
        };
    }

    function hasYearInTitle(label, year) {
        return new RegExp(`\\b${year}\\b`).test(label);
    }

    function filmRecords(item) {
        if (item.directors.size === 0 || item.values.release.size === 0) return [];
        const name = `“${item.label}” (${Array.from(item.directors).join(", ")})`;
        const records = [];
        if (item.values.release.size > 0) {
            const year = Math.min(...item.values.release);
            if (!hasYearInTitle(item.label, year)) {
                records.push(record(item, "release", {
                    type: "timeline", answer: year,
                    question: `First release of ${name}`,
                    explanation: `The earliest release year listed on Wikidata for ${name} is ${year}.`
                }));
            }
        }
        // Mehrere unterschiedliche Laufzeiten können auf verschiedene Fassungen hinweisen.
        if (item.values.runtime.size === 1) {
            const minutes = Math.round(Array.from(item.values.runtime)[0]);
            records.push(record(item, "runtime", {
                type: "number", answer: minutes, unit: "minutes",
                question: `Running time of ${name}, rounded to the nearest minute`,
                explanation: `Wikidata lists a running time of ${numberFormat.format(minutes)} minutes (rounded).`
            }));
        }
        return records;
    }

    function historyRecords(item) {
        const records = [];
        const starts = item.values.start;
        const points = item.values.point;
        const ends = item.values.end;
        const dates = starts.size === 1 ? starts : points;
        if (dates.size === 1 && (starts.size === 1 || starts.size === 0)) {
            const year = Array.from(dates)[0];
            if (!hasYearInTitle(item.label, year)) {
                records.push(record(item, "date", {
                    type: "timeline", answer: year,
                    question: `${starts.size === 1 ? "Start of" : "Year of"} ${item.label}`,
                    explanation: `${item.label} is recorded on Wikidata ${starts.size === 1 ? "as starting" : "as taking place"} in ${year}.`
                }));
            }
        }
        if (starts.size === 1 && ends.size === 1) {
            const start = Array.from(starts)[0];
            const end = Array.from(ends)[0];
            if (end > start && end - start <= 500) {
                records.push(record(item, "years", {
                    type: "number", answer: end - start, unit: "years",
                    question: `Years between the start and end years of ${item.label}`,
                    explanation: `The recorded start year is ${start} and the end year is ${end}, a difference of ${end - start} years.`
                }));
            }
        }
        return records;
    }

    function geographyRecords(item) {
        const records = [];
        if (item.values.ascent.size > 0) {
            const year = Math.min(...item.values.ascent);
            if (!hasYearInTitle(item.label, year)) {
                records.push(record(item, "ascent", {
                    type: "timeline", answer: year,
                    question: `First recorded ascent of ${item.label}`,
                    explanation: `Wikidata records the first ascent of ${item.label} in ${year}.`
                }));
            }
        }
        if (item.values.elevation.size === 1) {
            const metres = Math.round(Array.from(item.values.elevation)[0]);
            records.push(record(item, "elevation", {
                type: "number", answer: metres, unit: "metres",
                question: `Elevation of ${item.label}, rounded to the nearest metre`,
                explanation: `Wikidata lists an elevation of ${numberFormat.format(metres)} metres above sea level (rounded).`
            }));
        }
        return records;
    }

    function readCache(topic) {
        if (memoryCache.has(topic)) return memoryCache.get(topic);
        try {
            const cached = JSON.parse(localStorage.getItem(cachePrefix + topic));
            if (!cached || !Number.isFinite(cached.loadedAt) || cached.loadedAt > Date.now()
                || !Number.isInteger(cached.page) || cached.page < 0 || cached.page > 3
                || !Array.isArray(cached.records)) return null;
            const records = cached.records.filter((fact) => fact && fact.topic === topic
                && /^Q\d+$/.test(fact.entityId) && fact.id?.startsWith(fact.entityId + "-")
                && fact.source === `https://www.wikidata.org/wiki/${fact.entityId}`
                && ["timeline", "number"].includes(fact.type) && Number.isFinite(fact.answer)
                && typeof fact.question === "string");
            if (!records.length) return null;
            const cache = { ...cached, records };
            memoryCache.set(topic, cache);
            return cache;
        } catch {
            return null;
        }
    }

    async function queryWikidata(query) {
        // Requests staffeln; auch ein schneller Themenwechsel erzeugt keine Flut.
        const delay = Math.max(0, nextRequestAt - Date.now());
        nextRequestAt = Date.now() + delay + 350;
        if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
        const url = new URL(endpoint);
        url.searchParams.set("query", query);
        url.searchParams.set("timeout", "10s");
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        try {
            const response = await fetch(url, {
                headers: { Accept: "application/sparql-results+json" },
                credentials: "omit",
                signal: controller.signal
            });
            if (!response.ok) throw new Error(`Wikidata returned HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data.results?.bindings)) throw new Error("Unexpected Wikidata response");
            return data.results.bindings;
        } finally {
            clearTimeout(timeout);
        }
    }

    async function requestTopic(topic, cached) {
        const page = cached ? (cached.page + 1) % 4 : Math.floor(Math.random() * 4);
        try {
            // Erst passende Einträge begrenzen, dann nur für diese Einträge Details laden.
            const rows = await queryWikidata(candidateQuery(topic, page));
            const candidates = new Set(rows.flatMap((row) => {
                const id = row?.item?.value?.match(/^https?:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/)?.[1];
                return id && row.article?.value?.startsWith("https://en.wikipedia.org/wiki/") ? [id] : [];
            }));
            if (!candidates.size) throw new Error("No suitable items in this batch");
            const details = await queryWikidata(detailQuery(topic, Array.from(candidates)));
            const records = parseRows(details, topic, candidates);
            if (!records.length) throw new Error("No suitable facts in this batch");
            const cache = { loadedAt: Date.now(), page, records };
            memoryCache.set(topic, cache);
            try {
                localStorage.setItem(cachePrefix + topic, JSON.stringify(cache));
            } catch {
                // Das Spiel funktioniert auch ohne Browserspeicher.
            }
            return { topic, records, stale: false };
        } catch (error) {
            if (cached) return { topic, records: cached.records, stale: true };
            throw error;
        }
    }

    async function loadTopic(topic, force) {
        const cached = readCache(topic);
        if (!force && cached && Date.now() - cached.loadedAt < cacheLifetime) {
            return { topic, records: cached.records, stale: false };
        }
        if (pendingRequests.has(topic)) return pendingRequests.get(topic);
        const request = requestTopic(topic, cached);
        pendingRequests.set(topic, request);
        try {
            return await request;
        } finally {
            pendingRequests.delete(topic);
        }
    }

    async function load(topic, force = false) {
        const requested = topic === "all" ? Object.keys(topics) : [topic];
        if (requested.some((name) => !Object.hasOwn(topics, name))) throw new Error("Unknown topic");
        const results = await Promise.allSettled(requested.map((name) => loadTopic(name, force)));
        return {
            records: results.flatMap((result) => result.status === "fulfilled" ? result.value.records : []),
            failed: requested.filter((name, index) => results[index].status === "rejected"
                || results[index].value.stale)
        };
    }

    function shuffle(values) {
        const result = values.slice();
        for (let index = result.length - 1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
        }
        return result;
    }

    function matchesMode(fact, mode) {
        if (mode === "timeline") return fact.type === "timeline";
        if (mode === "numbers") return ["number", "comparison", "estimate"].includes(fact.type);
        return true;
    }

    function createRound(records, mode, seen = new Set()) {
        const eligible = shuffle(records.filter((fact) => matchesMode(fact, mode)));
        const pool = eligible.filter((fact) => !seen.has(fact.id))
            .concat(eligible.filter((fact) => seen.has(fact.id)));
        const entities = new Set();
        const selected = [];
        for (const fact of pool) {
            const entity = fact.entityId || fact.id;
            if (entities.has(entity)) continue;
            entities.add(entity);
            selected.push(fact);
            if (selected.length === 10) break;
        }

        let numberIndex = Math.floor(Math.random() * 2);
        return selected.map((fact) => {
            if (fact.type === "number") {
                const offset = Math.max(1, Math.round(fact.answer * (0.12 + Math.random() * 0.23)));
                return {
                    ...fact,
                    type: numberIndex++ % 2 === 0 ? "comparison" : "estimate",
                    reference: fact.answer + (Math.random() < 0.5 && fact.answer >= offset ? -offset : offset)
                };
            }
            if (fact.type === "timeline" && !Number.isFinite(fact.reference)) {
                const offset = 2 + Math.floor(Math.random() * 24);
                return { ...fact, reference: fact.answer + (Math.random() < 0.5 && fact.answer > offset ? -offset : offset) };
            }
            return { ...fact };
        });
    }

    return { load, createRound, matchesMode };
})();
