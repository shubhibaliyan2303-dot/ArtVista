/* ==================================================
   ARTVISTA 
   Interactive Museum Experiences
   ================================================== */

import {
    REGIONS,
    ERAS,
    EMOTIONS,
    COLOURS,
    WORLD_MAP,
    PASSPORT_STAMPS,
    STORAGE_KEYS,
    MESSAGES,
    getEra,
    analyzeArtDNA,
    readStorage,
    writeStorage
} from "./collections.js";

import {
    searchArtworks,
    findRelatedArtworks
} from "./museum-api.js";


// 01 — DOM UTILITIES

const $ = id => document.getElementById(id);

export function createElement(
    tag,
    className = "",
    content = ""
) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content) {
        element.textContent = content;
    }

    return element;

}

export function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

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


// 02 — ARTWORK PLACEHOLDER

export const PLACEHOLDER =

    "data:image/svg+xml;charset=UTF-8," +

    encodeURIComponent(`

        <svg xmlns="http://www.w3.org/2000/svg"
             width="600"
             height="800"
             viewBox="0 0 600 800">

            <rect width="600"
                  height="800"
                  fill="#23231f"/>

            <circle cx="300"
                    cy="350"
                    r="110"
                    fill="none"
                    stroke="#c4a36b"
                    stroke-width="1"/>

            <rect x="225"
                  y="275"
                  width="150"
                  height="150"
                  transform="rotate(45 300 350)"
                  fill="none"
                  stroke="#c4a36b"/>

            <text x="300"
                  y="550"
                  fill="#c4a36b"
                  font-size="35"
                  font-family="Georgia"
                  text-anchor="middle">

                ArtVista

            </text>

            <text x="300"
                  y="590"
                  fill="#aaa69d"
                  font-size="15"
                  text-anchor="middle">

                Artwork unavailable

            </text>

        </svg>

    `);


export function setArtworkImage(
    element,
    url,
    alt = ""
) {

    element.alt = alt;

    element.onerror = () => {

        element.onerror = null;

        element.src = PLACEHOLDER;

    };

    element.src = safeURL(url) || PLACEHOLDER;

}


// 03 — NOTIFICATION SYSTEM

let toastTimer;

export function showToast(message) {

    const toast = $("toast");

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3200);

}


// 04 — DIALOG MANAGEMENT

export function openDialog(dialog) {

    document.querySelectorAll("dialog[open]")
        .forEach(item => {

            if (item !== dialog) {
                item.close();
            }

        });

    if (!dialog.open) {

        dialog.showModal();

    }

    document.body.classList.add("modal-open");

}

export function closeDialog(dialog) {

    if (dialog.open) {

        dialog.close();

    }

    if (!document.querySelector("dialog[open]")) {

        document.body.classList.remove("modal-open");

    }

}

export function initializeDialogs() {

    const pairs = [

        ["close-artwork", "artwork-modal"],

        ["close-museum", "personal-museum"],

        ["close-comparison", "comparison-modal"]

    ];

    for (const [buttonId, dialogId] of pairs) {

        const dialog = $(dialogId);

        $(buttonId).addEventListener(
            "click",
            () => closeDialog(dialog)
        );

        dialog.addEventListener("close", () => {

            if (!document.querySelector("dialog[open]")) {

                document.body.classList.remove(
                    "modal-open"
                );

            }

        });

        dialog.addEventListener("click", event => {

            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();

            const outside =

                event.clientX < rect.left ||

                event.clientX > rect.right ||

                event.clientY < rect.top ||

                event.clientY > rect.bottom;

            if (outside) {

                closeDialog(dialog);

            }

        });

    }

}


// 05 — PERSONAL COLLECTION STATE

let favorites = readStorage(
    STORAGE_KEYS.favorites,
    []
);

if (!Array.isArray(favorites)) {

    favorites = [];

}

favorites = favorites.filter(art =>

    art &&
    typeof art.id === "string" &&
    typeof art.title === "string"

);

let passport = readStorage(
    STORAGE_KEYS.passport,
    {}
);

if (
    !passport ||
    typeof passport !== "object" ||
    Array.isArray(passport)
) {

    passport = {};

}

let selectedArtwork = null;

let comparisonSelection = null;

let galleryCollection = [];

let zoomLevel = 1;


export function getFavorites() {

    return [...favorites];

}

export function isFavorite(id) {

    return favorites.some(
        art => art.id === id
    );

}

export function setGalleryCollection(collection) {

    galleryCollection = collection;

}


// 06 — FAVORITE MANAGEMENT

export function toggleFavorite(art) {

    const index = favorites.findIndex(

        item => item.id === art.id

    );

    let saved;

    if (index >= 0) {

        favorites.splice(index, 1);

        saved = false;

        showToast(MESSAGES.removed);

    } else {

        favorites.push(art);

        saved = true;

        showToast(MESSAGES.saved);

    }

    const persisted = writeStorage(

        STORAGE_KEYS.favorites,

        favorites

    );

    if (!persisted) {

        showToast(
            "Collection updated for this session. Browser storage is unavailable."
        );

    }

    updateFavoriteUI();

    renderArtDNA();

    if ($("personal-museum").open) {

        renderPersonalMuseum();

    }

    return saved;

}


export function updateFavoriteUI() {

    $("favorite-count").textContent =

        favorites.length;

    document.querySelectorAll(
        "[data-favorite-id]"
    ).forEach(button => {

        const saved = isFavorite(

            button.dataset.favoriteId

        );

        button.textContent = saved ? "♥" : "♡";

        button.classList.toggle("saved", saved);

        button.setAttribute(
            "aria-pressed",
            String(saved)
        );

        button.setAttribute(
            "aria-label",
            saved
                ? "Remove from My Museum"
                : "Save to My Museum"
        );

    });

    if (selectedArtwork) {

        const saved = isFavorite(
            selectedArtwork.id
        );

        $("save-artwork").textContent = saved

            ? "♥ Saved — Remove"

            : "♡ Save to My Museum";

        $("save-artwork").setAttribute(
            "aria-pressed",
            String(saved)
        );

    }

}


// 07 — ARTWORK CARD COMPONENT

export function createArtworkCard(art) {

    const card = createElement(
        "article",
        "artwork-card"
    );

    const imageWrap = createElement(
        "div",
        "artwork-image"
    );

    const image = createElement("img");

    image.loading = "lazy";

    image.decoding = "async";

    setArtworkImage(
        image,
        art.image,
        art.title
    );

    const favorite = createElement(
        "button",
        "favorite-button"
    );

    favorite.type = "button";

    favorite.dataset.favoriteId = art.id;

    const saved = isFavorite(art.id);

    favorite.textContent = saved ? "♥" : "♡";

    favorite.classList.toggle("saved", saved);

    favorite.setAttribute(
        "aria-pressed",
        String(saved)
    );

    favorite.setAttribute(
        "aria-label",
        saved
            ? "Remove from My Museum"
            : "Save to My Museum"
    );

    favorite.addEventListener("click", event => {

        event.stopPropagation();

        toggleFavorite(art);

    });

    imageWrap.append(image, favorite);

    const info = createElement(
        "div",
        "artwork-info"
    );

    const title = createElement(
        "h3",
        "",
        art.title
    );

    const artist = createElement(
        "p",
        "",
        art.artist || "Unknown artist"
    );

    const date = createElement(
        "p",
        "",
        art.date || "Date unknown"
    );

    const source = createElement(
        "span",
        "artwork-source",
        art.sourceName
    );

    info.append(
        title,
        artist,
        date,
        source
    );

    const viewButton = createElement(
        "button",
        "text-button",
        "View artwork ↗"
    );

    viewButton.type = "button";

    viewButton.setAttribute(
        "aria-label",
        `View ${art.title}`
    );

    viewButton.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            openArtwork(art);

        }
    );

    info.append(viewButton);

    card.append(imageWrap, info);

    card.addEventListener(
        "click",
        () => openArtwork(art)
    );

    return card;

}


// 08 — LOADING SKELETONS

export function renderSkeletons(
    container,
    count = 8
) {

    container.replaceChildren();

    for (let i = 0; i < count; i++) {

        const card = createElement("div");

        card.setAttribute("aria-hidden", "true");

        card.append(

            createElement(
                "div",
                "skeleton skeleton-image"
            ),

            createElement(
                "div",
                "skeleton skeleton-line"
            ),

            createElement(
                "div",
                "skeleton skeleton-line"
            )

        );

        container.append(card);

    }

}


// 09 — EMPTY STATES

export function renderEmptyState(
    container,
    title,
    description
) {

    const state = createElement(
        "div",
        "empty-state"
    );

    state.append(

        createElement("h3", "", title),

        createElement("p", "", description)

    );

    container.replaceChildren(state);

}


// 10 — IMMERSIVE ARTWORK VIEWER

export function openArtwork(art) {

    if (!art) return;

    selectedArtwork = art;

    zoomLevel = 1;

    const image = $("viewer-image");

    setArtworkImage(

        image,

        art.fullImage || art.image,

        art.title

    );

    image.style.transform = "scale(1)";

    $("zoom-reset").textContent = "100%";

    $("viewer-title").textContent = art.title;

    $("viewer-artist").textContent =

        art.artist || "Unknown artist";

    $("viewer-date").textContent =

        art.date || "Date unknown";

    $("viewer-source").textContent =

        art.sourceName || "Museum collection";

    $("viewer-description").textContent =

        art.description ||

        "Explore the original museum record for more information about this artwork.";

    const metadata = $("viewer-metadata");

    metadata.replaceChildren();

    const fields = [

        ["Art form", art.type],

        ["Culture", art.culture],

        ["Region", art.region],

        ["Historical period", art.era],

        ["Medium", art.medium],

        ["Dimensions", art.dimensions],

        ["Credit", art.credit]

    ];

    for (const [label, value] of fields) {

        if (!value) continue;

        metadata.append(

            createElement("dt", "", label),

            createElement("dd", "", value)

        );

    }

    const original = $("viewer-original");

    const originalURL = safeURL(art.url);

    original.hidden = !originalURL;

    if (originalURL) {

        original.href = originalURL;

    } else {

        original.removeAttribute("href");

    }

    const license = $("viewer-license");

    license.replaceChildren();

    license.append(

        document.createTextNode(

            `${art.license || "See original license"} · ${art.credit || art.sourceName}`

        )

    );

    const licenseURL = safeURL(art.licenseURL);

    if (licenseURL) {

        const link = createElement(

            "a",

            "text-button",

            " View license ↗"

        );

        link.href = licenseURL;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        license.append(link);

    }

    updateFavoriteUI();

    renderRelatedArtworks(art);

    openDialog($("artwork-modal"));

    $("artwork-modal").scrollTop = 0;

}


// 11 — IMAGE ZOOM

function updateZoom() {

    zoomLevel = Math.max(

        1,

        Math.min(3, zoomLevel)

    );

    $("viewer-image").style.transform =

        `scale(${zoomLevel})`;

    $("zoom-reset").textContent =

        `${Math.round(zoomLevel * 100)}%`;

    $("zoom-out").disabled = zoomLevel <= 1;

    $("zoom-in").disabled = zoomLevel >= 3;

}

export function initializeViewer() {

    $("zoom-in").addEventListener(
        "click",
        () => {

            zoomLevel += 0.25;

            updateZoom();

        }
    );

    $("zoom-out").addEventListener(
        "click",
        () => {

            zoomLevel -= 0.25;

            updateZoom();

        }
    );

    $("zoom-reset").addEventListener(
        "click",
        () => {

            zoomLevel = 1;

            updateZoom();

        }
    );

    $("save-artwork").addEventListener(
        "click",
        () => {

            if (selectedArtwork) {

                toggleFavorite(selectedArtwork);

            }

        }
    );

    $("compare-artwork").addEventListener(
        "click",
        () => {

            if (selectedArtwork) {

                selectForComparison(
                    selectedArtwork
                );

            }

        }
    );

    $("artwork-modal").addEventListener(
        "close",
        () => {

            zoomLevel = 1;

            updateZoom();

        }
    );

}


// 12 — ART CONNECTIONS

function renderRelatedArtworks(art) {

    const container = $("related-artworks");

    const related = findRelatedArtworks(

        art,

        galleryCollection,

        4

    );

    container.replaceChildren();

    if (!related.length) {

        container.append(

            createElement(

                "p",

                "",

                "Explore more artworks to discover connections across artists, cultures and periods."

            )

        );

        return;

    }

    for (const item of related) {

        container.append(

            createArtworkCard(item)

        );

    }

}


// 13 — MASTERPIECE STUDIO

function selectForComparison(art) {

    if (!comparisonSelection) {

        comparisonSelection = art;

        showToast(MESSAGES.comparison);

        closeDialog($("artwork-modal"));

        return;

    }

    if (comparisonSelection.id === art.id) {

        comparisonSelection = null;

        showToast("Comparison selection cleared.");

        return;

    }

    const first = comparisonSelection;

    comparisonSelection = null;

    renderComparison(first, art);

}

function renderComparison(first, second) {

    const container = $("comparison-grid");

    container.replaceChildren();

    for (const art of [first, second]) {

        const item = createElement(
            "div",
            "comparison-item"
        );

        const image = createElement("img");

        setArtworkImage(

            image,

            art.fullImage || art.image,

            art.title

        );

        item.append(

            image,

            createElement("h3", "", art.title),

            createElement("p", "", art.artist),

            createElement("p", "", art.date),

            createElement(
                "p",
                "",
                `Region: ${art.region}`
            ),

            createElement(
                "p",
                "",
                `Art form: ${art.type}`
            ),

            createElement(
                "p",
                "",
                `Medium: ${art.medium}`
            ),

            createElement(
                "p",
                "",
                `Source: ${art.sourceName}`
            ),

            createElement(
                "p",
                "small-note",
                `${art.license} · ${art.credit}`
            )

        );

        const originalURL = safeURL(art.url);

        if (originalURL) {

            const link = createElement(
                "a",
                "text-button",
                "Original artwork record ↗"
            );

            link.href = originalURL;

            link.target = "_blank";

            link.rel = "noopener noreferrer";

            item.append(link);

        }

        container.append(item);

    }

    openDialog($("comparison-modal"));

    $("comparison-modal").scrollTop = 0;

}


// 14 — MY MUSEUM

export function renderPersonalMuseum() {

    const container = $("personal-collection");

    container.replaceChildren();

    if (!favorites.length) {

        renderEmptyState(

            container,

            "Your museum awaits.",

            "Save your favourite artworks to begin building a personal collection."

        );

        return;

    }

    for (const art of favorites) {

        container.append(

            createArtworkCard(art)

        );

    }

}

export function initializePersonalMuseum() {

    $("museum-button").addEventListener(

        "click",

        () => {

            renderPersonalMuseum();

            openDialog($("personal-museum"));

        }

    );

    updateFavoriteUI();

}


// 15 — ART DNA

function createDNAStat(
    label,
    value,
    detail
) {

    const stat = createElement(
        "div",
        "dna-stat"
    );

    stat.append(

        createElement("span", "", label),

        createElement("strong", "", value),

        createElement("p", "", detail)

    );

    return stat;

}

function createDNABars(
    title,
    values
) {

    const section = createElement(
        "div",
        "dna-stat"
    );

    section.append(

        createElement("h3", "", title)

    );

    for (const value of values.slice(0, 4)) {

        const label = createElement(

            "p",

            "",

            `${value.name} · ${value.percentage}%`

        );

        const bar = createElement(
            "div",
            "dna-bar"
        );

        const fill = createElement("span");

        fill.style.width =

            `${value.percentage}%`;

        bar.append(fill);

        section.append(label, bar);

    }

    if (!values.length) {

        section.append(

            createElement(
                "p",
                "",
                "Not enough metadata yet."
            )

        );

    }

    return section;

}

export function renderArtDNA() {

    const container = $("dna-result");

    const analysis = analyzeArtDNA(favorites);

    container.replaceChildren();

    if (!analysis) {

        const placeholder = createElement(
            "div",
            "dna-placeholder"
        );

        placeholder.append(

            createElement(
                "span",
                "dna-symbol",
                "✳"
            ),

            createElement(
                "h3",
                "",
                "Your story is waiting."
            ),

            createElement(
                "p",
                "",
                "Save artworks to discover your Art DNA."
            )

        );

        container.append(placeholder);

        return;

    }

    const identity = createElement(
        "div",
        "dna-placeholder"
    );

    identity.append(

        createElement(

            "span",

            "dna-symbol",

            analysis.identity.icon

        ),

        createElement(

            "span",

            "eyebrow",

            "Your artistic preference profile"

        ),

        createElement(

            "h3",

            "",

            analysis.identity.name

        ),

        createElement(

            "p",

            "",

            analysis.identity.description

        )

    );

    identity.style.marginBottom = "35px";

    const grid = createElement(
        "div",
        "dna-grid"
    );

    grid.append(

        createDNAStat(

            "Collection",

            String(analysis.total),

            "Saved masterpieces"

        ),

        createDNAStat(

            "Favourite art form",

            analysis.dominantType,

            "Based on saved artwork metadata"

        ),

        createDNAStat(

            "Most collected region",

            analysis.dominantRegion,

            "Your current collection"

        )

    );

    const bars = createElement(
        "div",
        "dna-grid"
    );

    bars.style.marginTop = "25px";

    bars.append(

        createDNABars(
            "Cultures",
            analysis.regions
        ),

        createDNABars(
            "Art forms",
            analysis.types
        ),

        createDNABars(
            "Historical periods",
            analysis.eras
        )

    );

    container.append(

        identity,

        grid,

        bars,

        createElement(

            "p",

            "small-note",

            analysis.preliminary

                ? "Preliminary profile — save at least five artworks for a broader overview."

                : "Your profile evolves as your collection grows."

        ),

        createElement(

            "p",

            "small-note",

            "Art DNA is a playful, metadata-based summary of your collection, not a psychological assessment."

        )

    );

}


// 16 — MUSEUM PASSPORT

export function unlockPassport(regionId) {

    const valid = REGIONS.some(

        region => region.id === regionId

    );

    if (!valid || passport[regionId]) {

        return;

    }

    passport[regionId] =

        new Date().toISOString();

    const persisted = writeStorage(

        STORAGE_KEYS.passport,

        passport

    );

    renderPassport();

    showToast(

        persisted

            ? MESSAGES.passport

            : "Cultural journey recorded for this session."

    );

}

export function renderPassport() {

    const container = $("passport-stamps");

    container.replaceChildren();

    for (const stamp of PASSPORT_STAMPS) {

        const unlocked = Boolean(

            passport[stamp.id]

        );

        const item = createElement(

            "div",

            unlocked

                ? "passport-stamp unlocked"

                : "passport-stamp"

        );

        const icon = createElement(

            "span",

            "stamp-icon",

            stamp.icon

        );

        if (unlocked) {

            icon.style.color = stamp.colour;

        }

        item.append(

            icon,

            createElement(
                "h3",
                "",
                stamp.name
            ),

            createElement(

                "p",

                "",

                unlocked

                    ? "✓ Explored"

                    : "Not yet explored"

            )

        );

        if (unlocked) {

            const date = new Date(

                passport[stamp.id]

            );

            if (!Number.isNaN(date.getTime())) {

                item.append(

                    createElement(

                        "p",

                        "",

                        date.toLocaleDateString()

                    )

                );

            }

        }

        container.append(item);

    }

}


// 17 — FEATURED IMAGE LOADING

const featuredCache = new Map();

async function findFeaturedImage(
    query,
    signal
) {

    if (featuredCache.has(query)) {

        return featuredCache.get(query);

    }

    try {

        const result = await searchArtworks({

            query,

            source: "commons",

            signal

        });

        const art = result.artworks[0];

        if (art) {

            featuredCache.set(query, art);

            return art;

        }

    } catch {

        return null;

    }

    return null;

}


// 18 — IMAGE ATTRIBUTION

function createAttribution(art) {

    const credit = createElement(

        "a",

        "artwork-credit",

        `${art.title} · ${art.artist} · ${art.license}`

    );

    const url = safeURL(art.url);

    if (url) {

        credit.href = url;

        credit.target = "_blank";

        credit.rel = "noopener noreferrer";

    }

    credit.style.display = "block";

    credit.style.fontSize = "10px";

    credit.style.marginTop = "8px";

    credit.style.color = "var(--muted)";

    credit.title = art.credit || "";

    return credit;

}


// 19 — LAZY FEATURED IMAGES

const imageQueue = [];

let activeImageRequests = 0;

const MAX_IMAGE_REQUESTS = 2;

function processImageQueue() {

    while (

        activeImageRequests < MAX_IMAGE_REQUESTS &&

        imageQueue.length

    ) {

        const job = imageQueue.shift();

        activeImageRequests++;

        Promise.resolve()

            .then(job)

            .catch(() => {})

            .finally(() => {

                activeImageRequests--;

                processImageQueue();

            });

    }

}

function enqueueImage(job) {

    imageQueue.push(job);

    processImageQueue();

}

let imageObserver = null;

function observeFeaturedImage(
    element,
    callback
) {

    if (!("IntersectionObserver" in window)) {

        enqueueImage(callback);

        return;

    }

    if (!imageObserver) {

        imageObserver = new IntersectionObserver(

            entries => {

                for (const entry of entries) {

                    if (entry.isIntersecting) {

                        imageObserver.unobserve(
                            entry.target
                        );

                        const job =

                            entry.target._imageJob;

                        if (job) {

                            enqueueImage(job);

                        }

                    }

                }

            },

            {
                rootMargin: "100px"
            }

        );

    }

    element._imageJob = callback;

    imageObserver.observe(element);

}


// 20 — INTERACTIVE ART ATLAS

export function initializeAtlas(onDiscover) {

    const map = $("atlas-map");

    map.innerHTML = WORLD_MAP;

    const svg = map.querySelector("svg");

    svg.setAttribute("role", "group");

    const namespace =

        "http://www.w3.org/2000/svg";

    for (const region of REGIONS) {

        const group = document.createElementNS(

            namespace,

            "g"

        );

        const x = region.coordinates[0] * 10;

        const y = region.coordinates[1] * 5;

        group.setAttribute(

            "transform",

            `translate(${x}, ${y})`

        );

        group.setAttribute("role", "button");

        group.setAttribute("tabindex", "0");

        group.setAttribute(

            "aria-label",

            `Explore ${region.name}`

        );

        group.style.cursor = "pointer";

        const outer = document.createElementNS(

            namespace,

            "circle"

        );

        outer.setAttribute("r", "15");

        outer.setAttribute("fill", "none");

        outer.setAttribute("stroke", "#c4a36b");

        outer.setAttribute("opacity", "0.65");

        const inner = document.createElementNS(

            namespace,

            "circle"

        );

        inner.setAttribute("r", "7");

        inner.setAttribute("fill", "#c4a36b");

        inner.setAttribute(

            "class",

            "map-region"

        );

        inner.style.fillOpacity = "1";

        const label = document.createElementNS(

            namespace,

            "text"

        );

        label.setAttribute("x", "0");

        label.setAttribute("y", "-22");

        label.setAttribute(

            "text-anchor",

            "middle"

        );

        label.setAttribute(

            "class",

            "map-label"

        );

        label.textContent = region.name;

        const explore = () => {

            onDiscover({

                query: "",

                region: region.id,

                type: "",

                title: region.name

            });

        };

        group.addEventListener("click", explore);

        group.addEventListener(

            "keydown",

            event => {

                if (

                    event.key === "Enter" ||

                    event.key === " "

                ) {

                    event.preventDefault();

                    explore();

                }

            }

        );

        group.append(outer, inner, label);

        svg.append(group);

    }

    const grid = $("region-grid");

    grid.replaceChildren();

    for (const region of REGIONS) {

        const wrapper = createElement("div");

        const card = createElement(

            "button",

            "region-card"

        );

        card.type = "button";

        card.style.width = "100%";

        card.style.backgroundImage =

            `linear-gradient(135deg, ${region.colour}, #171713)`;

        const content = createElement(

            "div",

            "region-content"

        );

        content.append(

            createElement(

                "span",

                "eyebrow",

                region.subtitle

            ),

            createElement(

                "h3",

                "",

                region.name

            ),

            createElement(

                "p",

                "",

                region.description

            )

        );

        card.append(content);

        card.addEventListener(

            "click",

            () => onDiscover({

                query: "",

                region: region.id,

                type: "",

                title: region.name

            })

        );

        wrapper.append(card);

        grid.append(wrapper);

        observeFeaturedImage(card, async () => {

            const art = await findFeaturedImage(

                region.featuredQuery

            );

            if (!art) return;

            const image = createElement("img");

            setArtworkImage(

                image,

                art.image,

                ""

            );

            card.prepend(image);

            wrapper.append(

                createAttribution(art)

            );

        });

    }

}


// 21 — TIME MACHINE

let eraController = null;

let eraVersion = 0;

let eraTimer = null;

export function initializeTimeline(onDiscover) {

    const slider = $("era-slider");

    slider.max = String(ERAS.length - 1);

    const image = $("timeline-image");

    const attribution = createElement(

        "div",

        "small-note"

    );

    image.style.position = "relative";

    image.after(attribution);

    // Keep attribution within the timeline content
    // rather than adding another grid column.

    document.querySelector(
        ".timeline-content"
    ).append(attribution);

    async function updateEraImage(era, version) {

        eraController = new AbortController();

        const controller = eraController;

        const art = await findFeaturedImage(

            era.featuredQuery,

            controller.signal

        );

        if (

            controller.signal.aborted ||

            version !== eraVersion ||

            !art

        ) {

            return;

        }

        const url = safeURL(art.image);

        if (url) {

            image.style.backgroundImage =

                `url("${url}")`;

        }

        image.setAttribute("role", "img");

        image.setAttribute(

            "aria-label",

            art.title

        );

        attribution.replaceChildren(

            createAttribution(art)

        );

    }

    function updateEra() {

        const era = getEra(slider.value);

        const version = ++eraVersion;

        clearTimeout(eraTimer);

        eraController?.abort();

        $("era-year").textContent = era.year;

        $("era-title").textContent = era.title;

        $("era-description").textContent =

            era.description;

        slider.setAttribute(

            "aria-valuetext",

            era.year

        );

        image.style.backgroundImage =

            `linear-gradient(135deg, ${era.colour}, #171713)`;

        image.removeAttribute("role");

        image.removeAttribute("aria-label");

        attribution.replaceChildren();

        eraTimer = setTimeout(

            () => updateEraImage(era, version),

            300

        );

    }

    slider.addEventListener("input", updateEra);

    $("explore-era").addEventListener(

        "click",

        () => {

            const era = getEra(slider.value);

            onDiscover({

                query: era.query,

                region: "",

                type: "",

                dateBegin: era.dateBegin,

                dateEnd: era.dateEnd,

                title: era.title

            });

        }

    );

    updateEra();

}


// 22 — EMOTION GALLERY

export function initializeEmotions(onDiscover) {

    const grid = $("emotion-grid");

    grid.replaceChildren();

    for (const emotion of EMOTIONS) {

        const wrapper = createElement("div");

        const card = createElement(

            "button",

            "emotion-card"

        );

        card.type = "button";

        card.style.width = "100%";

        card.style.backgroundImage =

            `linear-gradient(135deg, ${emotion.colour}, #171713)`;

        const content = createElement(

            "div",

            "emotion-content"

        );

        content.append(

            createElement(

                "span",

                "eyebrow",

                emotion.icon

            ),

            createElement(

                "h3",

                "",

                emotion.name

            ),

            createElement(

                "p",

                "",

                emotion.description

            )

        );

        card.append(content);

        card.addEventListener(

            "click",

            () => onDiscover({

                query: emotion.query,

                region: "",

                type: "",

                title: emotion.name

            })

        );

        wrapper.append(card);

        grid.append(wrapper);

        observeFeaturedImage(card, async () => {

            const art = await findFeaturedImage(

                emotion.featuredQuery

            );

            if (!art) return;

            const image = createElement("img");

            setArtworkImage(

                image,

                art.image,

                ""

            );

            card.prepend(image);

            wrapper.append(

                createAttribution(art)

            );

        });

    }

}


// 23 — CHROMATIC UNIVERSE

export function initializeColours(onDiscover) {

    const palette = $("colour-palette");

    palette.replaceChildren();

    for (const colour of COLOURS) {

        const button = createElement(

            "button",

            "colour-swatch"

        );

        button.type = "button";

        button.setAttribute(

            "aria-label",

            `Explore ${colour.name} artworks`

        );

        const circle = createElement(

            "span",

            "colour-circle"

        );

        circle.style.background = colour.hex;

        circle.setAttribute("aria-hidden", "true");

        button.append(

            circle,

            createElement(

                "span",

                "",

                colour.name

            )

        );

        button.addEventListener(

            "mouseenter",

            () => {

                $("colour-description")

                    .textContent = colour.description;

            }

        );

        button.addEventListener(

            "focus",

            () => {

                $("colour-description")

                    .textContent = colour.description;

            }

        );

        button.addEventListener(

            "click",

            () => {

                $("colour-description")

                    .textContent = colour.description;

                onDiscover({

                    query: colour.query,

                    region: "",

                    type: "",

                    title: colour.name

                });

            }

        );

        palette.append(button);

    }

}


// 24 — GRAND ENTRANCE

export function initializeEntrance() {

    const entrance = $("entrance");

    const enterButton = $("enter-museum");

    const background = [

        document.querySelector(".site-header"),

        $("main"),

        document.querySelector(".site-footer"),

        $("back-to-top")

    ].filter(Boolean);

    function enterMuseum() {

        entrance.classList.add("entered");

        document.body.style.overflow = "";

        background.forEach(element => {

            element.inert = false;

        });

        writeStorage(

            STORAGE_KEYS.entrance,

            true

        );

        document.querySelector(".logo")?.focus();

    }

    if (

        readStorage(

            STORAGE_KEYS.entrance,

            false

        )

    ) {

        entrance.hidden = true;

        return;

    }

    document.body.style.overflow = "hidden";

    background.forEach(element => {

        element.inert = true;

    });

    enterButton.focus();

    enterButton.addEventListener(

        "click",

        enterMuseum,

        { once: true }

    );

    entrance.addEventListener(

        "transitionend",

        event => {

            if (

                event.target === entrance &&

                entrance.classList.contains("entered")

            ) {

                entrance.hidden = true;

            }

        }

    );

}


// 25 — THEME SWITCHING

export function initializeTheme() {

    const button = $("theme-toggle");

    let theme = readStorage(

        STORAGE_KEYS.theme,

        "dark"

    );

    if (!["light", "dark"].includes(theme)) {

        theme = "dark";

    }

    function applyTheme() {

        document.body.dataset.theme = theme;

        button.textContent =

            theme === "dark" ? "☀" : "☾";

        button.setAttribute(

            "aria-label",

            theme === "dark"

                ? "Switch to light theme"

                : "Switch to dark theme"

        );

        document.querySelector(

            'meta[name="theme-color"]'

        )?.setAttribute(

            "content",

            theme === "dark"

                ? "#10100e"

                : "#f4f0e7"

        );

    }

    applyTheme();

    button.addEventListener(

        "click",

        () => {

            theme = theme === "dark"

                ? "light"

                : "dark";

            writeStorage(

                STORAGE_KEYS.theme,

                theme

            );

            applyTheme();

        }

    );

}


// 26 — NAVIGATION

export function initializeNavigation() {

    const menu = $("menu-toggle");

    const navigation = $("navigation");

    menu.addEventListener("click", () => {

        const opened = navigation.classList.toggle(

            "open"

        );

        menu.setAttribute(

            "aria-expanded",

            String(opened)

        );

    });

    navigation.querySelectorAll("a")

        .forEach(link => {

            link.addEventListener(

                "click",

                () => {

                    navigation.classList.remove(

                        "open"

                    );

                    menu.setAttribute(

                        "aria-expanded",

                        "false"

                    );

                }

            );

        });

    const backToTop = $("back-to-top");

    window.addEventListener(

        "scroll",

        () => {

            backToTop.classList.toggle(

                "visible",

                window.scrollY > 600

            );

        },

        { passive: true }

    );

    backToTop.addEventListener(

        "click",

        () => window.scrollTo({

            top: 0,

            behavior: "smooth"

        })

    );

}


// 27 — GALLERY MODE

export function initializeGalleryMode() {

    const button = $("gallery-mode");

    button.addEventListener("click", () => {

        const enabled = document.body.classList.toggle(

            "gallery-mode"

        );

        button.textContent = enabled

            ? "Exit gallery mode ×"

            : "Gallery mode ⛶";

        button.setAttribute(

            "aria-pressed",

            String(enabled)

        );

        $("gallery").scrollIntoView({

            behavior: "smooth"

        });

    });

    document.addEventListener(

        "keydown",

        event => {

            if (

                event.key === "Escape" &&

                document.body.classList.contains(

                    "gallery-mode"

                ) &&

                !document.querySelector("dialog[open]")

            ) {

                button.click();

            }

        }

    );

}


// 28 — SCROLL REVEAL

export function initializeScrollReveal() {

    if (

        !("IntersectionObserver" in window) ||

        window.matchMedia(

            "(prefers-reduced-motion: reduce)"

        ).matches

    ) {

        return;

    }

    const observer = new IntersectionObserver(

        entries => {

            for (const entry of entries) {

                if (entry.isIntersecting) {

                    entry.target.classList.add(

                        "visible"

                    );

                    observer.unobserve(

                        entry.target

                    );

                }

            }

        },

        {
            threshold: 0.08
        }

    );

    document.querySelectorAll(

        ".section-heading, .manifesto h2, .colour-palette"

    ).forEach(element => {

        element.classList.add("reveal");

        observer.observe(element);

    });

}


// 29 — INITIALIZE ALL EXPERIENCES

export function initializeExperiences(onDiscover) {

    initializeDialogs();

    initializeTheme();

    initializeNavigation();

    initializeEntrance();

    initializeViewer();

    initializePersonalMuseum();

    initializeAtlas(onDiscover);

    initializeTimeline(onDiscover);

    initializeEmotions(onDiscover);

    initializeColours(onDiscover);

    initializeGalleryMode();

    initializeScrollReveal();

    renderArtDNA();

    renderPassport();

}

/* END OF INTERACTIVE MUSEUM EXPERIENCES */