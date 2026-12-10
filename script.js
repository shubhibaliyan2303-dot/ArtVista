/* ==================================================
   ARTVISTA 
   Main Application Controller
   ================================================== */

import {

    searchArtworks,
    discoverWorldArt,
    getFeaturedArtwork,
    removeDuplicates

} from "./museum-api.js";

import {

    REGIONS,
    MESSAGES,
    getRandomDiscovery,
    getDailyDiscovery,
    getLoadingMessage

} from "./collections.js";

import {

    initializeExperiences,
    createArtworkCard,
    renderSkeletons,
    renderEmptyState,
    setGalleryCollection,
    openArtwork,
    unlockPassport,
    showToast,
    getFavorites

} from "./experiences.js";


// 01 — DOM REFERENCES

const $ = id => document.getElementById(id);

const elements = {

    searchForm: $("search-form"),

    searchInput: $("search-input"),

    regionFilter: $("region-filter"),

    typeFilter: $("type-filter"),

    sourceFilter: $("source-filter"),

    resetFilters: $("reset-filters"),

    artworkGrid: $("artwork-grid"),

    galleryStatus: $("gallery-status"),

    resultCount: $("result-count"),

    loadMore: $("load-more"),

    surpriseButton: $("surprise-button"),

    heroArtwork: $("hero-artwork"),

    heroTitle: $("hero-title"),

    heroArtist: $("hero-artist")

};


// 02 — APPLICATION STATE

const state = {

    artworks: [],

    query: "",

    region: "",

    type: "",

    source: "all",

    dateBegin: null,

    dateEnd: null,

    title: "Global Discovery",

    pages: {

        met: 1,

        commons: 1

    },

    hasMore: true,

    loading: false,

    discoveryMode: true,

    discoveryIndex: 0,

    requestVersion: 0,

    controller: null,

    surpriseController: null,

    featuredArtwork: null

};


// 03 — GLOBAL DISCOVERY QUERIES

const WORLD_QUERIES = [

    "Japanese woodblock print",

    "Indian miniature painting",

    "Chinese landscape painting",

    "Egyptian ceramic",

    "African textile",

    "Persian manuscript",

    "European landscape painting",

    "American landscape painting",

    "Oceanian decorative art",

    "Islamic geometric art",

    "Korean ceramics",

    "Southeast Asian art",

    "Mexican pottery",

    "Botanical illustration",

    "Historical embroidery",

    "Impressionist landscape"

];


// 04 — GENERAL UTILITIES

function safeURL(value) {

    try {

        const url = new URL(value);

        return url.protocol === "https:"
            ? url.href
            : "";

    } catch {

        return "";

    }

}


function normalize(value) {

    return String(value || "")

        .toLowerCase()

        .normalize("NFKD")

        .replace(/[\u0300-\u036f]/g, "")

        .trim();

}


function scrollToGallery() {

    $("gallery").scrollIntoView({

        behavior: window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches

            ? "instant"

            : "smooth"

    });

}


function resetPagination() {

    state.pages = {

        met: 1,

        commons: 1

    };

    state.hasMore = true;

    state.discoveryIndex = 0;

}


function cancelCurrentRequest() {

    state.controller?.abort();

    state.controller = null;

}


function getSearchOptions(signal) {

    return {

        query: state.query,

        region: state.region,

        type: state.type,

        source: state.source,

        dateBegin: state.dateBegin,

        dateEnd: state.dateEnd,

        pages: { ...state.pages },

        signal

    };

}


// 05 — LOADING MANAGEMENT

function setLoading(loading, append = false) {

    state.loading = loading;

    elements.loadMore.disabled = loading;

    elements.artworkGrid.setAttribute(

        "aria-busy",

        String(loading)

    );

    if (loading) {

        elements.galleryStatus.textContent =

            getLoadingMessage();

        elements.loadMore.textContent =

            "Discovering...";

        if (!append) {

            renderSkeletons(

                elements.artworkGrid,

                8

            );

            elements.resultCount.textContent = "";

        }

    } else {

        elements.loadMore.textContent =

            "Discover More ↓";

    }

}


// 06 — RESULT COUNT

function updateResultCount() {

    const count = state.artworks.length;

    const label = count === 1

        ? "artwork"

        : "artworks";

    const context = state.title

        ? ` · ${state.title}`

        : "";

    elements.resultCount.textContent =

        `${count} ${label} discovered${context}`;

}


// 07 — RENDER ARTWORK GALLERY

function renderGallery() {

    const grid = elements.artworkGrid;

    grid.replaceChildren();

    setGalleryCollection(state.artworks);

    if (!state.artworks.length) {

        renderEmptyState(

            grid,

            MESSAGES.empty.title,

            MESSAGES.empty.description

        );

    } else {

        const fragment =

            document.createDocumentFragment();

        state.artworks.forEach(art => {

            fragment.append(

                createArtworkCard(art)

            );

        });

        grid.append(fragment);

    }

    updateResultCount();

    elements.loadMore.hidden =

        !state.hasMore;

}


// 08 — MERGE SEARCH RESULTS

function mergeArtworks(incoming, append) {

    const existing = append

        ? state.artworks

        : [];

    const merged = removeDuplicates([

        ...existing,

        ...incoming

    ]);

    const added = merged.length - existing.length;

    state.artworks = merged;

    return added;

}


// 09 — REGIONAL MATCHING

function matchesRegion(art, region) {

    if (!region) return true;

    return art.region === region;

}


function matchesType(art, type) {

    if (!type) return true;

    const normalizedType = normalize(type);

    const artworkType = normalize(art.type);

    if (normalizedType === "photograph") {

        return artworkType === "photography";

    }

    return artworkType.includes(normalizedType);

}


function matchesDate(art) {

    if (

        state.dateBegin === null ||

        state.dateEnd === null

    ) {

        return true;

    }

    if (

        art.year === null ||

        art.year === undefined

    ) {

        return false;

    }

    return (

        art.year >= state.dateBegin &&

        art.year <= state.dateEnd

    );

}


function filterArtworks(artworks) {

    return artworks.filter(art =>

        matchesRegion(art, state.region) &&

        matchesType(art, state.type) &&

        matchesDate(art)

    );

}


// 10 — ERROR STATES

function renderError(message) {

    elements.galleryStatus.textContent = message;

    if (!state.artworks.length) {

        renderEmptyState(

            elements.artworkGrid,

            MESSAGES.error.title,

            MESSAGES.error.description

        );

    }

    elements.loadMore.hidden = false;

    elements.loadMore.textContent = "Try Again ↻";

}


// 11 — PARTIAL SOURCE FAILURE

function reportSourceStatus(result) {

    if (!result.errors?.length) {

        elements.galleryStatus.textContent = "";

        return;

    }

    const failedSources = [

        ...new Set(

            result.errors.map(error => error.source)

        )

    ].map(source =>

        source === "met"

            ? "The Met"

            : "Wikimedia Commons"

    );

    if (state.artworks.length) {

        elements.galleryStatus.textContent =

            `Some collections are temporarily unavailable (${failedSources.join(", ")}). Showing available artworks.`;

    } else {

        elements.galleryStatus.textContent =

            "Some museum collections could not be reached.";

    }

}


// 12 — STANDARD ARTWORK SEARCH

async function performSearch({

    append = false,

    scroll = false

} = {}) {

    cancelCurrentRequest();

    const controller = new AbortController();

    state.controller = controller;

    const version = ++state.requestVersion;

    if (!append) {

        state.artworks = [];

        resetPagination();

    }

    state.discoveryMode = false;

    setLoading(true, append);

    elements.loadMore.hidden = false;

    if (scroll) {

        scrollToGallery();

    }

    try {

        let incoming = [];

        let errors = [];

        let successfulSources = 0;

        let hasMore = true;

        // Explore additional pages if filters remove
        // too many results.

        for (let attempt = 0; attempt < 3; attempt++) {

            const result = await searchArtworks(

                getSearchOptions(controller.signal)

            );

            if (

                controller.signal.aborted ||

                version !== state.requestVersion

            ) {

                return;

            }

            incoming.push(

                ...filterArtworks(result.artworks)

            );

            errors.push(...result.errors);

            successfulSources +=

                result.successfulSources;

            state.pages = result.nextPages;

            hasMore = result.hasMore;

            if (

                incoming.length >= 8 ||

                !hasMore ||

                successfulSources === 0

            ) {

                break;

            }

        }

        state.hasMore = hasMore;

        if (successfulSources === 0) {

            throw new Error(

                "Museum collections are unavailable."

            );

        }

        const added = mergeArtworks(

            incoming,

            append

        );

        renderGallery();

        reportSourceStatus({ errors });

        // A passport stamp is awarded only when
        // eligible regional artworks are discovered.

        if (state.region && incoming.length) {

            unlockPassport(state.region);

        }

        if (!added && append) {

            elements.galleryStatus.textContent =

                state.hasMore

                    ? "No new eligible artworks on this page. You can continue exploring."

                    : "You have reached the end of this collection.";

        }

        if (!state.artworks.length) {

            elements.galleryStatus.textContent =

                "Try a broader search or remove some filters.";

        }

    } catch (error) {

        if (

            controller.signal.aborted ||

            version !== state.requestVersion

        ) {

            return;

        }

        console.warn(

            "ArtVista search error:",

            error.message

        );

        renderError(

            "The museum archives could not be reached. Please try again."

        );

    } finally {

        if (version === state.requestVersion) {

            setLoading(false);

            if (

                !state.artworks.length &&

                elements.galleryStatus.textContent.includes(

                    "could not be reached"

                )

            ) {

                elements.loadMore.textContent =

                    "Try Again ↻";

            }

        }

    }

}


// 13 — INITIAL GLOBAL DISCOVERY

async function loadGlobalDiscovery({

    scroll = false

} = {}) {

    cancelCurrentRequest();

    const controller = new AbortController();

    state.controller = controller;

    const version = ++state.requestVersion;

    state.discoveryMode = true;

    state.artworks = [];

    state.title = "Around the World";

    resetPagination();

    setLoading(true);

    elements.loadMore.hidden = false;

    if (scroll) {

        scrollToGallery();

    }

    try {

        // Start with a small, culturally diverse
        // selection instead of waiting for every region.

        const initialQueries = [

            "Japanese woodblock print",

            "Indian miniature painting",

            "Chinese landscape painting",

            "Egyptian ceramic"

        ];

        let successfulSources = 0;

        const errors = [];

        // Two searches at a time.

        for (

            let i = 0;

            i < initialQueries.length;

            i += 2

        ) {

            const batch = initialQueries.slice(

                i,

                i + 2

            );

            const results = await Promise.allSettled(

                batch.map(query =>

                    searchArtworks({

                        query,

                        source: state.source,

                        signal: controller.signal

                    })

                )

            );

            if (

                controller.signal.aborted ||

                version !== state.requestVersion

            ) {

                return;

            }

            for (const result of results) {

                if (result.status !== "fulfilled") {

                    continue;

                }

                successfulSources +=

                    result.value.successfulSources;

                errors.push(...result.value.errors);

                mergeArtworks(

                    result.value.artworks.slice(0, 4),

                    true

                );

            }

            // Display results progressively.

            if (state.artworks.length) {

                renderGallery();

                elements.galleryStatus.textContent =

                    "Exploring more cultures...";

            }

        }

        state.discoveryIndex =

            initialQueries.length;

        state.hasMore =

            state.discoveryIndex < WORLD_QUERIES.length;

        if (!successfulSources) {

            throw new Error(

                "Global discovery unavailable"

            );

        }

        renderGallery();

        reportSourceStatus({ errors });

        if (!state.artworks.length) {

            elements.galleryStatus.textContent =

                "Try searching for a specific artist or artistic tradition.";

        }

    } catch (error) {

        if (

            controller.signal.aborted ||

            version !== state.requestVersion

        ) {

            return;

        }

        renderError(

            "The global collections could not be reached. Try again."

        );

    } finally {

        if (version === state.requestVersion) {

            setLoading(false);

            if (!state.artworks.length) {

                elements.loadMore.textContent =

                    "Try Again ↻";

            }

        }

    }

}


// 14 — LOAD MORE GLOBAL ARTWORKS

async function loadMoreDiscovery() {

    if (state.loading || !state.hasMore) {

        return;

    }

    cancelCurrentRequest();

    const controller = new AbortController();

    state.controller = controller;

    const version = ++state.requestVersion;

    setLoading(true, true);

    try {

        const batch = WORLD_QUERIES.slice(

            state.discoveryIndex,

            state.discoveryIndex + 2

        );

        const results = await Promise.allSettled(

            batch.map(query =>

                searchArtworks({

                    query,

                    source: state.source,

                    signal: controller.signal

                })

            )

        );

        if (

            controller.signal.aborted ||

            version !== state.requestVersion

        ) {

            return;

        }

        const incoming = [];

        const errors = [];

        let successfulSources = 0;

        for (const result of results) {

            if (result.status !== "fulfilled") {

                continue;

            }

            successfulSources +=

                result.value.successfulSources;

            incoming.push(

                ...result.value.artworks.slice(0, 6)

            );

            errors.push(...result.value.errors);

        }

        if (!successfulSources) {

            throw new Error(

                "Collections unavailable"

            );

        }

        state.discoveryIndex += batch.length;

        state.hasMore =

            state.discoveryIndex < WORLD_QUERIES.length;

        const added = mergeArtworks(

            incoming,

            true

        );

        renderGallery();

        reportSourceStatus({ errors });

        if (!added) {

            elements.galleryStatus.textContent =

                state.hasMore

                    ? "No new artworks in this group. Continue exploring."

                    : "You have explored the available discovery collections.";

        }

    } catch (error) {

        if (

            controller.signal.aborted ||

            version !== state.requestVersion

        ) {

            return;

        }

        elements.galleryStatus.textContent =

            "More artworks could not be loaded. Please try again.";

    } finally {

        if (version === state.requestVersion) {

            setLoading(false);

        }

    }

}


// 15 — EXPERIENCE DISCOVERY HANDLER

function handleDiscovery(options = {}) {

    state.query = options.query || "";

    state.region = options.region || "";

    state.type = options.type || "";

    state.dateBegin = options.dateBegin ?? null;

    state.dateEnd = options.dateEnd ?? null;

    state.title = options.title || "Discovery";

    elements.searchInput.value = state.query;

    elements.regionFilter.value = state.region;

    elements.typeFilter.value = state.type;

    performSearch({

        scroll: true

    });

}


// 16 — SEARCH FORM

function initializeSearch() {

    elements.searchForm.addEventListener(

        "submit",

        event => {

            event.preventDefault();

            state.query =

                elements.searchInput.value.trim();

            state.region =

                elements.regionFilter.value;

            state.type =

                elements.typeFilter.value;

            state.source =

                elements.sourceFilter.value;

            state.dateBegin = null;

            state.dateEnd = null;

            state.title = state.query ||

                state.region ||

                "Global Discovery";

            if (

                !state.query &&

                !state.region &&

                !state.type

            ) {

                loadGlobalDiscovery();

                return;

            }

            performSearch();

        }

    );

}


// 17 — FILTER MANAGEMENT

function initializeFilters() {

    function applyFilters() {

        state.query =

            elements.searchInput.value.trim();

        state.region =

            elements.regionFilter.value;

        state.type =

            elements.typeFilter.value;

        state.source =

            elements.sourceFilter.value;

        state.title =

            state.query ||

            state.region ||

            "Filtered Discovery";

        if (

            !state.query &&

            !state.region &&

            !state.type &&

            state.dateBegin === null

        ) {

            loadGlobalDiscovery();

        } else {

            performSearch();

        }

    }

    [

        elements.regionFilter,

        elements.typeFilter,

        elements.sourceFilter

    ].forEach(filter => {

        filter.addEventListener(

            "change",

            applyFilters

        );

    });

    elements.resetFilters.addEventListener(

        "click",

        () => {

            elements.searchInput.value = "";

            elements.regionFilter.value = "";

            elements.typeFilter.value = "";

            elements.sourceFilter.value = "all";

            state.query = "";

            state.region = "";

            state.type = "";

            state.source = "all";

            state.dateBegin = null;

            state.dateEnd = null;

            loadGlobalDiscovery();

        }

    );

}


// 18 — PAGINATION

function initializePagination() {

    elements.loadMore.addEventListener(

        "click",

        () => {

            if (state.loading) return;

            if (!state.artworks.length) {

                if (state.discoveryMode) {

                    loadGlobalDiscovery();

                } else if (state.hasMore) {

                    performSearch({

                        append: true

                    });

                } else {

                    performSearch();

                }

                return;

            }

            if (state.discoveryMode) {

                loadMoreDiscovery();

            } else {

                performSearch({

                    append: true

                });

            }

        }

    );

}


// 19 — FEATURED MASTERPIECE

function displayFeaturedArtwork(art) {

    if (!art) return;

    const url = safeURL(

        art.fullImage || art.image

    );

    if (!url) return;

    state.featuredArtwork = art;

    const image = new Image();

    image.onload = () => {

        elements.heroArtwork.style.backgroundImage =

            `url("${url}")`;

        elements.heroTitle.textContent = art.title;

        elements.heroArtist.textContent =

            `${art.artist} · ${art.date}`;

        const caption = document.querySelector(

            ".hero-caption"

        );

        caption.style.cursor = "pointer";

        caption.setAttribute("role", "button");

        caption.setAttribute("tabindex", "0");

        caption.setAttribute(

            "aria-label",

            `Explore featured artwork: ${art.title}`

        );

        caption.onclick = () => openArtwork(art);

        caption.onkeydown = event => {

            if (

                event.key === "Enter" ||

                event.key === " "

            ) {

                event.preventDefault();

                openArtwork(art);

            }

        };

        let credit = $("hero-credit");

        if (!credit) {

            credit = document.createElement("p");

            credit.id = "hero-credit";

            credit.style.fontSize = "10px";

            credit.style.marginTop = "8px";

            caption.append(credit);

        }

        credit.textContent =

            `${art.sourceName} · ${art.license}`;

    };

    image.onerror = () => {

        console.warn(

            "Featured artwork image unavailable"

        );

    };

    image.src = url;

}


async function initializeFeaturedArtwork() {

    try {

        const art = await getFeaturedArtwork();

        if (art) {

            displayFeaturedArtwork(art);

            return;

        }

        const result = await searchArtworks({

            query: "landscape painting",

            source: "commons"

        });

        if (result.artworks.length) {

            displayFeaturedArtwork(

                result.artworks[0]

            );

        }

    } catch (error) {

        console.warn(

            "Featured artwork unavailable:",

            error.message

        );

    }

}


// 20 — SERENDIPITY EXPERIENCE

function initializeSurprise() {

    elements.surpriseButton.addEventListener(

        "click",

        async () => {

            state.surpriseController?.abort();

            const controller =

                new AbortController();

            state.surpriseController = controller;

            elements.surpriseButton.disabled = true;

            elements.surpriseButton.textContent =

                "Discovering...";

            try {

                const savedIds = new Set(

                    getFavorites().map(art => art.id)

                );

                const available =

                    state.artworks.filter(

                        art => !savedIds.has(art.id)

                    );

                // Prefer an artwork already available
                // for an immediate response.

                if (available.length) {

                    const randomIndex = Math.floor(

                        Math.random() * available.length

                    );

                    openArtwork(

                        available[randomIndex]

                    );

                    return;

                }

                const result = await searchArtworks({

                    query: getRandomDiscovery(),

                    source: state.source,

                    signal: controller.signal

                });

                if (controller.signal.aborted) {

                    return;

                }

                if (result.artworks.length) {

                    const index = Math.floor(

                        Math.random() *

                        result.artworks.length

                    );

                    openArtwork(

                        result.artworks[index]

                    );

                } else {

                    showToast(

                        "No surprise artwork available. Try exploring the gallery first."

                    );

                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    showToast(

                        "Discovery is temporarily unavailable."

                    );

                }

            } finally {

                if (

                    state.surpriseController ===

                    controller

                ) {

                    elements.surpriseButton.disabled =

                        false;

                    elements.surpriseButton.textContent =

                        "Surprise Me";

                }

            }

        }

    );

}


// 21 — ART OF THE DAY

function initializeDailyDiscovery() {

    const actions = document.querySelector(

        ".hero-actions"

    );

    const button = document.createElement("button");

    button.type = "button";

    button.className = "outline-button";

    button.textContent = "Art of the Day ✦";

    button.addEventListener(

        "click",

        () => handleDiscovery({

            query: getDailyDiscovery(),

            title: "Art of the Day"

        })

    );

    actions.append(button);

}


// 22 — KEYBOARD SHORTCUTS

function initializeKeyboardShortcuts() {

    document.addEventListener(

        "keydown",

        event => {

            const target = event.target;

            const typing =

                target instanceof HTMLElement &&

                (

                    ["INPUT", "TEXTAREA", "SELECT"]

                        .includes(target.tagName) ||

                    target.isContentEditable

                );

            if (

                typing ||

                event.ctrlKey ||

                event.metaKey ||

                event.altKey ||

                document.querySelector("dialog[open]") ||

                (

                    !$("entrance").hidden &&

                    !$("entrance").classList.contains(

                        "entered"

                    )

                )

            ) {

                return;

            }

            if (event.key === "/") {

                event.preventDefault();

                scrollToGallery();

                elements.searchInput.focus();

            }

        }

    );

}


// 23 — NETWORK STATUS

function initializeNetworkStatus() {

    window.addEventListener(

        "offline",

        () => {

            showToast(

                "You are offline. Live artwork discovery requires an internet connection."

            );

        }

    );

    window.addEventListener(

        "online",

        () => {

            showToast(

                "Connection restored. You can continue exploring."

            );

        }

    );

}


// 24 — ACCESSIBILITY ENHANCEMENTS

function initializeAccessibility() {

    $("artwork-modal").setAttribute(

        "aria-labelledby",

        "viewer-title"

    );

    const museumTitle =

        $("personal-museum").querySelector("h2");

    museumTitle.id = "museum-dialog-title";

    $("personal-museum").setAttribute(

        "aria-labelledby",

        museumTitle.id

    );

    const comparisonTitle =

        $("comparison-modal").querySelector("h2");

    comparisonTitle.id = "comparison-dialog-title";

    $("comparison-modal").setAttribute(

        "aria-labelledby",

        comparisonTitle.id

    );

    $("gallery-mode").setAttribute(

        "aria-pressed",

        "false"

    );

    $("zoom-out").disabled = true;

    elements.searchInput.title =

        "Search artworks. Press / to focus search.";

}


// 25 — APPLICATION INITIALIZATION

async function initializeArtVista() {

    console.log(

        "%c ArtVista 2.0 ",

        "background:#10100e;color:#c4a36b;font-size:22px;padding:12px;"

    );

    console.log(

        "The World Is Your Museum"

    );

    initializeExperiences(handleDiscovery);

    initializeSearch();

    initializeFilters();

    initializePagination();

    initializeSurprise();

    initializeDailyDiscovery();

    initializeKeyboardShortcuts();

    initializeNetworkStatus();

    initializeAccessibility();

    // Load the hero and gallery independently.

    initializeFeaturedArtwork();

    await loadGlobalDiscovery();

}


// 26 — START APPLICATION

initializeArtVista().catch(error => {

    console.error(

        "ArtVista initialization error:",

        error

    );

    // Allow access to the page even if
    // an initialization error occurs.

    $("entrance").hidden = true;

    document.body.style.overflow = "";

    document.querySelectorAll("[inert]")

        .forEach(element => {

            element.inert = false;

        });

    elements.galleryStatus.textContent =

        "ArtVista could not initialize completely. Please refresh the page.";

});


/* END OF ARTVISTA MAIN CONTROLLER */
