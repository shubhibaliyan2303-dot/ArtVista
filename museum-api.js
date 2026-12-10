/* ==================================================
   ARTVISTA 
   Global Museum Discovery Engine
   ================================================== */

const MET_BASE =
    "https://collectionapi.metmuseum.org/public/collection";

const COMMONS_BASE =
    "https://commons.wikimedia.org/w/api.php";

const PAGE_SIZE = 16;
const CACHE_LIMIT = 400;

const requestCache = new Map();
const artworkCache = new Map();


// 01 — GENERAL UTILITIES

function cacheSet(cache, key, value) {

    if (cache.size >= CACHE_LIMIT) {
        cache.delete(cache.keys().next().value);
    }

    cache.set(key, value);

}

function cleanText(value) {

    if (!value) return "";

    const documentObject = new DOMParser()
        .parseFromString(String(value), "text/html");

    return (documentObject.body.textContent || "")
        .replace(/\s+/g, " ")
        .trim();

}

function safeURL(value) {

    if (!value) return "";

    try {

        const url = new URL(value);

        return url.protocol === "https:"
            ? url.href
            : "";

    } catch {

        return "";

    }

}

function shorten(value, limit = 650) {

    const text = cleanText(value);

    return text.length > limit
        ? text.slice(0, limit).trim() + "…"
        : text;

}

function normalize(value) {

    return String(value || "")
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}


// 02 — NETWORK REQUEST ENGINE

async function requestJSON(
    url,
    { signal, timeout = 18000 } = {}
) {

    if (signal?.aborted) {
        throw new DOMException(
            "Request cancelled",
            "AbortError"
        );
    }

    if (requestCache.has(url)) {
        return requestCache.get(url);
    }

    const controller = new AbortController();

    const cancelRequest = () => controller.abort();

    signal?.addEventListener(
        "abort",
        cancelRequest,
        { once: true }
    );

    const timer = setTimeout(
        cancelRequest,
        timeout
    );

    try {

        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {

            throw new Error(
                `Museum request failed (${response.status})`
            );

        }

        const data = await response.json();

        if (data.error) {
            throw new Error(
                data.error.info || "Museum API error"
            );
        }

        cacheSet(requestCache, url, data);

        return data;

    } finally {

        clearTimeout(timer);

        signal?.removeEventListener(
            "abort",
            cancelRequest
        );

    }

}

// FAMILY-FRIENDLY CONTENT FILTER

function isFamilyFriendly(...values) {

    const text = normalize(values.join(" "));

    const restrictedPatterns = [
        /\bnud(e|es|ity)\b/i,
        /\bnaked(ness)?\b/i,
        /\berotic(a|ism)?\b/i,
        /\bsexual\b/i,
        /\bnsfw\b/i,
        /\bporn\w*\b/i,
        /\bexplicit\b/i,
        /\buncensored\b/i,
        /\b18\+/i,
        /\bgraphic violence\b/i,
        /\bdecapitation\b/i,
        /\bmutilation\b/i,
        /\bshunga\b/i
    ];

    return !restrictedPatterns.some(
        pattern => pattern.test(text)
    );

}

// 03 — GEOGRAPHICAL METADATA

const REGION_KEYWORDS = {

    India: [
        "india", "indian", "mughal",
        "rajput", "rajasthan", "deccan",
        "bengal", "pahari", "chola"
    ],

    China: [
        "china", "chinese", "ming",
        "qing", "tang dynasty", "song dynasty"
    ],

    Japan: [
        "japan", "japanese", "edo",
        "ukiyo-e", "meiji"
    ],

    Africa: [
        "africa", "african", "nigeria",
        "ghana", "congo", "mali",
        "yoruba", "ethiopia", "benin"
    ],

    Europe: [
        "europe", "european", "france",
        "french", "italian", "italy",
        "dutch", "netherlands", "british",
        "england", "german", "germany",
        "spanish", "spain", "greek",
        "greece", "flemish", "austrian",
        "norwegian", "swedish", "belgian"
    ],

    Egypt: [
        "egypt", "egyptian",
        "pharaoh", "thebes", "am arna",
        "ptolemaic", "amarna"
    ],

    Persia: [
        "persia", "persian", "iran",
        "iranian", "safavid", "qajar"
    ],

    America: [
        "america", "american", "mexico",
        "mexican", "peru", "peruvian",
        "maya", "aztec", "inca",
        "brazil", "canada", "united states"
    ],

    Oceania: [
        "oceania", "oceanic", "polynesia",
        "melanesia", "australia",
        "maori", "new zealand",
        "papua new guinea"
    ]

};

export function detectRegion(...values) {

    const text = normalize(values.join(" "));

    for (const [region, keywords]
        of Object.entries(REGION_KEYWORDS)) {

        const matched = keywords.some(keyword => {

            const escaped = keyword.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            return new RegExp(
                `\\b${escaped}\\b`,
                "i"
            ).test(text);

        });

        if (matched) return region;

    }

    return "Unclassified";

}


// 04 — ART FORM CLASSIFICATION

export function detectArtType(...values) {

    const text = normalize(values.join(" "));

    if (/photograph|daguerreotype/.test(text)) {
        return "Photography";
    }

    if (/painting|oil on|watercolor|watercolour|gouache/.test(text)) {
        return "Painting";
    }

    if (/sculpture|statue|figurine|statuette|carving/.test(text)) {
        return "Sculpture";
    }

    if (/drawing|sketch|charcoal|graphite/.test(text)) {
        return "Drawing";
    }

    if (/print|etching|woodblock|engraving|lithograph/.test(text)) {
        return "Print";
    }

    if (/textile|fabric|tapestry|embroidery|silk/.test(text)) {
        return "Textile";
    }

    if (/ceramic|porcelain|pottery|earthenware|stoneware/.test(text)) {
        return "Ceramic";
    }

    return "Other";

}


// 05 — HISTORICAL PERIOD CLASSIFICATION

export function detectEra(year) {

    if (year === null ||
        year === undefined ||
        year === "") {

        return "Unknown period";

    }

    const number = Number(year);

    if (!Number.isFinite(number)) {
        return "Unknown period";
    }

    if (number < 500) {
        return "Ancient Worlds";
    }

    if (number < 1400) {
        return "Medieval Traditions";
    }

    if (number < 1600) {
        return "1400–1599";
    }

    if (number < 1750) {
        return "1600–1749";
    }

    if (number < 1850) {
        return "1750–1849";
    }

    if (number < 1900) {
        return "1850–1899";
    }

    return "Modern & Contemporary";

}


// 06 — METROPOLITAN MUSEUM FORMAT

function normalizeMetArtwork(art) {
    if (!isFamilyFriendly(
        art.title,
        art.objectName,
        art.classification,
        art.medium,
        JSON.stringify(art.tags || [])
    )) {
        return null;
    }
    if (!art.isPublicDomain) {
        return null;
    }

    const image = safeURL(
        art.primaryImageSmall || art.primaryImage
    );

    if (!image) return null;

    const region = detectRegion(
        art.culture,
        art.country,
        art.region,
        art.artistNationality
    );

    const type = detectArtType(
        art.classification,
        art.objectName,
        art.medium
    );

    const year = Number.isFinite(art.objectBeginDate)
        ? art.objectBeginDate
        : null;

    return {

        id: `met-${art.objectID}`,

        source: "met",

        sourceName: "The Metropolitan Museum of Art",

        title: cleanText(art.title) || "Untitled",

        artist:
            cleanText(art.artistDisplayName) ||
            "Unknown artist",

        date:
            cleanText(art.objectDate) ||
            "Date unknown",

        year,

        era: detectEra(year),

        region,

        culture:
            cleanText(art.culture) ||
            cleanText(art.country) ||
            "Not specified",

        type,

        medium:
            cleanText(art.medium) ||
            "Not specified",

        dimensions:
            cleanText(art.dimensions) ||
            "Not specified",

        description: shorten([

            art.artistDisplayBio,
            art.period,
            art.dynasty,
            art.culture,
            art.department

        ].filter(Boolean).join(". ")),

        image,

        fullImage:
            safeURL(art.primaryImage) || image,

        url:
            safeURL(art.objectURL) ||
            `https://www.metmuseum.org/art/collection/search/${art.objectID}`,

        license: "Public Domain / Met Open Access",

        credit:
            cleanText(art.creditLine) ||
            "The Metropolitan Museum of Art"

    };

}


// 07 — FETCH INDIVIDUAL MET ARTWORK

export async function getMetArtwork(id, signal) {

    const numericId = String(id)
        .replace(/^met-/, "");

    const key = `met-${numericId}`;

    if (artworkCache.has(key)) {
        return artworkCache.get(key);
    }

    const data = await requestJSON(

        `${MET_BASE}/v1/objects/${numericId}`,

        { signal }

    );

    const artwork = normalizeMetArtwork(data);

    if (artwork) {
        cacheSet(artworkCache, key, artwork);
    }

    return artwork;

}


// 08 — SEARCH MET COLLECTION

export async function searchMet({

    query = "",
    region = "",
    type = "",
    page = 1,
    dateBegin = null,
    dateEnd = null,
    signal

} = {}) {

    const searchTerm = [

        query,
        region,
        type

    ].filter(Boolean).join(" ") || "art";

    const artworks = [];

    let offset = (page - 1) * PAGE_SIZE;

    let total = 0;
    let hasMore = true;

    // Explore additional results when museum records
    // do not contain eligible public-domain images.

    for (let attempt = 0; attempt < 3; attempt++) {

        if (signal?.aborted) {
            throw new DOMException(
                "Cancelled",
                "AbortError"
            );
        }

        const params = new URLSearchParams({

            q: searchTerm,

            hasImages: "true",

            limit: String(PAGE_SIZE),

            offset: String(offset)

        });

        if (dateBegin !== null && dateEnd !== null) {

            params.set("dateBegin", String(dateBegin));

            params.set("dateEnd", String(dateEnd));

        }

        const data = await requestJSON(

            `${MET_BASE}/v1.1/search?${params}`,

            { signal }

        );

        const ids = data.objectIDs || [];

        total = data.total || 0;

        if (!ids.length) {

            hasMore = false;
            break;

        }

        // Fetch in small batches.

        for (let i = 0; i < ids.length; i += 4) {

            const batch = ids.slice(i, i + 4);

            const results = await Promise.allSettled(

                batch.map(id =>
                    getMetArtwork(id, signal)
                )

            );

            for (const result of results) {

                if (
                    result.status === "fulfilled" &&
                    result.value
                ) {

                    const art = result.value;

                    if (
                        type &&
                        !normalize(art.type)
                            .includes(normalize(type))
                    ) {
                        continue;
                    }

                    if (
                        dateBegin !== null &&
                        dateEnd !== null &&
                        (
                            art.year === null ||
                            art.year < dateBegin ||
                            art.year > dateEnd
                        )
                    ) {
                        continue;
                    }

                    artworks.push(art);

                }

            }

        }

        if (signal?.aborted) {
            throw new DOMException(
                "Cancelled",
                "AbortError"
            );
        }

        offset += ids.length;

        hasMore = offset < total;

        if (
            artworks.length >= 8 ||
            !hasMore
        ) {
            break;
        }

    }

    return {

        artworks,

        total,

        hasMore,

        nextPage:
            Math.ceil(offset / PAGE_SIZE) + 1,

        source: "met"

    };

}


// 09 — WIKIMEDIA METADATA UTILITIES

function metadataValue(metadata, key) {

    return cleanText(
        metadata?.[key]?.value || ""
    );

}

function isSupportedLicense(metadata) {

    const license = normalize(
        metadataValue(
            metadata,
            "LicenseShortName"
        )
    );

    return (

        license === "public domain" ||

        license === "pd" ||

        license === "pdm" ||

        license.startsWith("cc0") ||

        /^cc by(?:-sa)? [1-4]\.0$/.test(license)

    );

}

function extractYear(date) {

    const text = cleanText(date);

    if (!text) return null;

    const match = text.match(
        /\b(\d{1,4})\s*(BCE|BC)\b/i
    );

    if (match) {
        return -Number(match[1]);
    }

    const commonYear = text.match(
        /\b(1[0-9]{3}|20[0-9]{2})\b/
    );

    return commonYear
        ? Number(commonYear[1])
        : null;

}


// 10 — NORMALIZE WIKIMEDIA ARTWORK

function normalizeCommonsArtwork(page) {
    const filename = normalize(page.title);

    const irrelevantPatterns = [
        /painting a staircase/,
        /painting a wall/,
        /painting a house/,
        /painting a fence/,
        /construction work/,
        /renovation/,
        /painting a building/,
        /house painter/,
        /stock photo/,
        /selfie/
    ];

    if (irrelevantPatterns.some(
        pattern => pattern.test(filename)
    )) {
        return null;
    }

    const info = page.imageinfo?.[0];

    if (!info) return null;

    const metadata = info.extmetadata || {};
    if (!isFamilyFriendly(
        page.title,
        metadataValue(metadata, "ObjectName"),
        metadataValue(metadata, "ImageDescription"),
        metadataValue(metadata, "Categories"),
        metadataValue(metadata, "ImageTitle")
    )) {
        return null;
    }

    if (!isSupportedLicense(metadata)) {
        return null;
    }

    if (!/^image\/(jpeg|png|webp)$/.test(
        info.mime || ""
    )) {
        return null;
    }

    const image = safeURL(
        info.thumburl || info.url
    );

    if (!image) return null;

    const title =

        metadataValue(metadata, "ObjectName") ||

        cleanText(page.title)
            .replace(/^File:/i, "")
            .replace(/\.[^.]+$/, "")
            .replace(/_/g, " ");

    const artist =

        metadataValue(metadata, "Artist") ||

        "Unknown creator";

    const description = metadataValue(
        metadata,
        "ImageDescription"
    );

    const categories = metadataValue(
        metadata,
        "Categories"
    );

    const date = metadataValue(
        metadata,
        "DateTimeOriginal"
    );

    const year = extractYear(date);

    const region = detectRegion(
        title,
        description,
        categories
    );

    const type = detectArtType(
        title,
        description,
        categories
    );

    return {

        id: `commons-${page.pageid}`,

        source: "commons",

        sourceName: "Wikimedia Commons",

        title: shorten(
            /title\s*QS:|label\s*QS:|P1476/i.test(title)
                ? page.title
                    .replace(/^File:/i, "")
                    .replace(/\.[^.]+$/, "")
                    .replace(/_/g, " ")
                : title,
            180
        ),

        artist: shorten(artist, 180),
        date: date 
            ? date.split(/date\s*QS:|QS:/i)[0].trim()
            : "Date unknown",

        year,

        era: detectEra(year),

        region,

        culture:
            region === "Unclassified"
                ? "Not specified"
                : region,

        type,

        medium: "See original record",

        dimensions:
            info.width && info.height
                ? `${info.width} × ${info.height} px (digital image)`
                : "Not specified",

        description: shorten(description),

        image,

        fullImage:
            safeURL(info.url) || image,

        url:
            safeURL(info.descriptionurl) ||
            `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,

        license:
            metadataValue(
                metadata,
                "LicenseShortName"
            ),

        licenseURL:
            safeURL(
                metadata?.LicenseUrl?.value
            ),

        credit:
            metadataValue(metadata, "Credit") ||
            artist

    };

}


// 11 — SEARCH WIKIMEDIA COMMONS

export async function searchCommons({

    query = "",
    region = "",
    type = "",
    page = 1,
    dateBegin = null,
    dateEnd = null,
    signal

} = {}) {

    const searchTerm = [

        query,
        region,
        type || "museum artwork"
        

    ].filter(Boolean).join(" ");

    const params = new URLSearchParams({

        action: "query",

        generator: "search",

        gsrsearch: searchTerm,

        gsrnamespace: "6",

        gsrlimit: String(PAGE_SIZE),

        gsroffset:
            String((page - 1) * PAGE_SIZE),

        prop: "imageinfo",

        iiprop:
            "url|extmetadata|mime|size",

        iiurlwidth: "800",

        format: "json",

        formatversion: "2",

        origin: "*"

    });

    const data = await requestJSON(

        `${COMMONS_BASE}?${params}`,

        { signal }

    );

    const pages = data.query?.pages || [];

    const artworks = [];

    for (const item of pages) {

        const art = normalizeCommonsArtwork(item);

        if (!art) continue;

        if (
            type &&
            !normalize(art.type)
                .includes(normalize(type))
        ) {
            continue;
        }

        if (
            dateBegin !== null &&
            dateEnd !== null &&
            (
                art.year === null ||
                art.year < dateBegin ||
                art.year > dateEnd
            )
        ) {
            continue;
        }

        cacheSet(artworkCache, art.id, art);

        artworks.push(art);

    }

    return {

        artworks,

        total: null,

        hasMore: Boolean(data.continue),

        nextPage: page + 1,

        source: "commons"

    };

}


// 12 — DUPLICATE DETECTION

export function removeDuplicates(artworks) {

    const ids = new Set();

    const signatures = new Set();

    return artworks.filter(art => {

        if (!art || ids.has(art.id)) {
            return false;
        }

        const signature = [

            normalize(art.title),

            normalize(art.artist),

            normalize(art.date)

        ].join("|");

        const knownArtist =

            art.artist !== "Unknown artist" &&

            art.artist !== "Unknown creator";

        if (
            knownArtist &&
            signatures.has(signature)
        ) {
            return false;
        }

        ids.add(art.id);

        if (knownArtist) {
            signatures.add(signature);
        }

        return true;

    });

}


// 13 — INTERLEAVE DIFFERENT SOURCES

function interleaveCollections(collections) {

    const result = [];

    const longest = Math.max(

        0,

        ...collections.map(
            collection => collection.length
        )

    );

    for (let i = 0; i < longest; i++) {

        for (const collection of collections) {

            if (collection[i]) {
                result.push(collection[i]);
            }

        }

    }

    return result;

}


// 14 — UNIFIED GLOBAL SEARCH

export async function searchArtworks({

    query = "",
    region = "",
    type = "",
    source = "all",

    pages = {
        met: 1,
        commons: 1
    },

    dateBegin = null,
    dateEnd = null,
    signal

} = {}) {

    const tasks = [];

    const sources = [];

    const options = {

        query,

        region,

        type,

        dateBegin,

        dateEnd,

        signal

    };

    if (
        (source === "all" || source === "met") &&
        pages.met !== null
    ) {

        sources.push("met");

        tasks.push(

            searchMet({

                ...options,

                page: pages.met || 1

            })

        );

    }

    if (
        (source === "all" || source === "commons") &&
        pages.commons !== null
    ) {

        sources.push("commons");

        tasks.push(

            searchCommons({

                ...options,

                page: pages.commons || 1

            })

        );

    }

    const results = await Promise.allSettled(tasks);

    if (signal?.aborted) {

        throw new DOMException(
            "Search cancelled",
            "AbortError"
        );

    }

    const collections = [];

    const errors = [];

    const nextPages = {

        met: null,

        commons: null

    };

    let total = 0;

    let successfulSources = 0;

    results.forEach((result, index) => {

        const name = sources[index];

        if (result.status === "fulfilled") {

            successfulSources++;

            const data = result.value;

            collections.push(data.artworks);

            total += data.total || 0;

            nextPages[name] = data.hasMore
                ? data.nextPage
                : null;

        } else {

            errors.push({

                source: name,

                message:
                    result.reason?.message ||
                    "Collection unavailable"

            });

        }

    });

    return {

        artworks: removeDuplicates(

            interleaveCollections(collections)

        ),

        total,

        nextPages,

        hasMore:
            nextPages.met !== null ||
            nextPages.commons !== null,

        successfulSources,

        errors

    };

}


// 15 — GLOBAL DISCOVERY COLLECTION

const DISCOVERY_REGIONS = [

    {
        region: "India",
        query: "miniature painting"
    },

    {
        region: "Japan",
        query: "woodblock print"
    },

    {
        region: "China",
        query: "landscape painting"
    },

    {
        region: "Egypt",
        query: "ancient art"
    },

    {
        region: "Africa",
        query: "textile sculpture"
    },

    {
        region: "Persia",
        query: "manuscript painting"
    },

    {
        region: "Europe",
        query: "landscape painting"
    },

    {
        region: "America",
        query: "art"
    },

    {
        region: "Oceania",
        query: "traditional art"
    }

];

export async function discoverWorldArt({

    signal,

    source = "all"

} = {}) {

    const collections = [];

    const errors = [];

    let successfulSources = 0;

    // Process two regional searches at a time.

    for (
        let i = 0;
        i < DISCOVERY_REGIONS.length;
        i += 2
    ) {

        if (signal?.aborted) {

            throw new DOMException(
                "Discovery cancelled",
                "AbortError"
            );

        }

        const batch = DISCOVERY_REGIONS.slice(
            i,
            i + 2
        );

        const results = await Promise.allSettled(

            batch.map(item =>

                searchArtworks({

                    ...item,

                    source,

                    signal

                })

            )

        );

        for (const result of results) {

            if (result.status === "fulfilled") {

                collections.push(
                    result.value.artworks.slice(0, 3)
                );

                errors.push(...result.value.errors);

                successfulSources +=
                    result.value.successfulSources;

            }

        }

    }

    return {

        artworks: removeDuplicates(

            interleaveCollections(collections)

        ),

        errors,

        successfulSources

    };

}


// 16 — RELATED ARTWORK DISCOVERY

export function findRelatedArtworks(

    selected,

    collection,

    limit = 4

) {

    return collection

        .filter(art => art.id !== selected.id)

        .map(art => {

            let score = 0;

            if (

                normalize(art.artist) ===
                normalize(selected.artist) &&

                !normalize(art.artist)
                    .startsWith("unknown")

            ) {
                score += 5;
            }

            if (

                art.region === selected.region &&

                art.region !== "Unclassified"

            ) {
                score += 3;
            }

            if (

                art.type === selected.type &&

                art.type !== "Other"

            ) {
                score += 2;
            }

            if (

                art.era === selected.era &&

                art.era !== "Unknown period"

            ) {
                score += 2;
            }

            return { art, score };

        })

        .filter(item => item.score > 0)

        .sort((a, b) => b.score - a.score)

        .slice(0, limit)

        .map(item => item.art);

}


// 17 — FEATURED ARTWORK

export async function getFeaturedArtwork(signal) {

    const featuredIds = [

        436535,

        437127,

        436532

    ];

    for (const id of featuredIds) {

        if (signal?.aborted) return null;

        try {

            const art = await getMetArtwork(
                id,
                signal
            );

            if (art) return art;

        } catch (error) {

            console.warn(
                "Featured artwork unavailable:",
                error.message
            );

        }

    }

    return null;

}


// 18 — ARTWORK CACHE ACCESS

export function getCachedArtwork(id) {

    return artworkCache.get(id) || null;

}

export function clearMuseumCache() {

    requestCache.clear();

    artworkCache.clear();

}

/* END OF GLOBAL MUSEUM ENGINE */