/* ==================================================
   ARTVISTA
   Cultural Collections & Discovery Experiences
   ================================================== */


// 01 — ART ATLAS

export const REGIONS = [

    {
        id: "India",
        name: "India",
        subtitle: "A thousand stories",
        description:
            "Miniature paintings, intricate textiles and centuries of artistic traditions.",
        query: "Indian art",
        icon: "✺",
        colour: "#a85b38",
        coordinates: [69, 43],
        traditions: [
            "Mughal",
            "Rajput",
            "Pahari",
            "Chola",
            "Deccan"
        ],
        featuredQuery: "Mughal miniature painting"
    },

    {
        id: "China",
        name: "China",
        subtitle: "Harmony and nature",
        description:
            "Ink landscapes, calligraphy, porcelain and refined craftsmanship.",
        query: "Chinese art",
        icon: "☯",
        colour: "#536d59",
        coordinates: [76, 33],
        traditions: [
            "Ink painting",
            "Ming",
            "Qing",
            "Tang",
            "Song"
        ],
        featuredQuery: "Chinese landscape painting"
    },

    {
        id: "Japan",
        name: "Japan",
        subtitle: "Beauty in simplicity",
        description:
            "Woodblock prints, delicate landscapes and expressive visual traditions.",
        query: "Japanese art",
        icon: "❀",
        colour: "#9b454b",
        coordinates: [87, 34],
        traditions: [
            "Ukiyo-e",
            "Edo",
            "Meiji",
            "Ink painting"
        ],
        featuredQuery: "Japanese woodblock print"
    },

    {
        id: "Africa",
        name: "Africa",
        subtitle: "Many voices, many traditions",
        description:
            "Sculpture, textiles, symbolic forms and diverse artistic heritage.",
        query: "African art",
        icon: "◇",
        colour: "#987044",
        coordinates: [52, 61],
        traditions: [
            "Yoruba",
            "Benin",
            "Asante",
            "Kongo"
        ],
        featuredQuery: "African textile"
    },

    {
        id: "Europe",
        name: "Europe",
        subtitle: "An evolving imagination",
        description:
            "From medieval manuscripts to Renaissance art and modern movements.",
        query: "European art",
        icon: "✧",
        colour: "#52647b",
        coordinates: [51, 25],
        traditions: [
            "Renaissance",
            "Baroque",
            "Romanticism",
            "Impressionism"
        ],
        featuredQuery: "European landscape painting"
    },

    {
        id: "Egypt",
        name: "Egypt",
        subtitle: "Echoes of antiquity",
        description:
            "Ancient symbols, decorative objects and enduring visual traditions.",
        query: "Egyptian art",
        icon: "△",
        colour: "#b18b45",
        coordinates: [56, 43],
        traditions: [
            "Old Kingdom",
            "Middle Kingdom",
            "New Kingdom",
            "Ptolemaic"
        ],
        featuredQuery: "Ancient Egyptian decorative art"
    },

    {
        id: "Persia",
        name: "Persia",
        subtitle: "Poetry in colour",
        description:
            "Illuminated manuscripts, intricate patterns and exquisite ceramics.",
        query: "Persian art",
        icon: "❖",
        colour: "#477e87",
        coordinates: [63, 35],
        traditions: [
            "Safavid",
            "Qajar",
            "Miniature painting",
            "Persian ceramics"
        ],
        featuredQuery: "Persian manuscript painting"
    },

    {
        id: "America",
        name: "The Americas",
        subtitle: "Continents of creativity",
        description:
            "Indigenous artistic traditions, landscapes and diverse cultural expressions.",
        query: "American art",
        icon: "✷",
        colour: "#8c6552",
        coordinates: [23, 43],
        traditions: [
            "Maya",
            "Aztec",
            "Andean",
            "American landscape"
        ],
        featuredQuery: "American landscape painting"
    },

    {
        id: "Oceania",
        name: "Oceania",
        subtitle: "Stories across oceans",
        description:
            "Artistic traditions from Australia, the Pacific Islands and New Zealand.",
        query: "Oceanian art",
        icon: "≈",
        colour: "#397b83",
        coordinates: [86, 77],
        traditions: [
            "Maori",
            "Polynesian",
            "Melanesian",
            "Australian"
        ],
        featuredQuery: "Oceanian traditional art"
    }

];


// 02 — TIME MACHINE

export const ERAS = [

    {
        id: "ancient",
        year: "3000 BCE – 499 CE",
        title: "Ancient Worlds",
        description:
            "Discover early civilizations through decorative objects, architecture, sculpture and symbolic art.",
        query: "ancient art",
        featuredQuery: "ancient Egyptian art",
        dateBegin: -3000,
        dateEnd: 499,
        colour: "#b18b45"
    },

    {
        id: "medieval",
        year: "500 – 1399",
        title: "Medieval Traditions",
        description:
            "Explore illuminated manuscripts, sacred architecture, ceramics and cultural exchange across regions.",
        query: "medieval art",
        featuredQuery: "medieval illuminated manuscript",
        dateBegin: 500,
        dateEnd: 1399,
        colour: "#6d7250"
    },

    {
        id: "early-modern",
        year: "1400 – 1599",
        title: "New Perspectives",
        description:
            "Discover Renaissance innovations, Asian painting traditions and the artistic worlds of expanding empires.",
        query: "painting",
        featuredQuery: "Renaissance landscape painting",
        dateBegin: 1400,
        dateEnd: 1599,
        colour: "#8c6247"
    },

    {
        id: "seventeenth-century",
        year: "1600 – 1749",
        title: "Splendour & Detail",
        description:
            "Explore dramatic European compositions, Mughal court paintings, Persian manuscripts and East Asian craftsmanship.",
        query: "painting",
        featuredQuery: "Mughal miniature painting",
        dateBegin: 1600,
        dateEnd: 1749,
        colour: "#792f3e"
    },

    {
        id: "romantic",
        year: "1750 – 1849",
        title: "Nature & Imagination",
        description:
            "Journey through expressive landscapes, changing artistic traditions and new ways of representing the world.",
        query: "landscape",
        featuredQuery: "Romantic landscape painting",
        dateBegin: 1750,
        dateEnd: 1849,
        colour: "#536b75"
    },

    {
        id: "impressionist",
        year: "1850 – 1899",
        title: "Light & Transformation",
        description:
            "Discover changing approaches to colour, light and everyday life, including Impressionism and Japanese printmaking.",
        query: "painting",
        featuredQuery: "Impressionist landscape painting",
        dateBegin: 1850,
        dateEnd: 1899,
        colour: "#83926e"
    },

    {
        id: "modern",
        year: "1900 – Present",
        title: "Reimagining Art",
        description:
            "Explore abstraction, experimentation and new artistic perspectives through available openly licensed works.",
        query: "modern art",
        featuredQuery: "abstract painting",
        dateBegin: 1900,
        dateEnd: new Date().getFullYear(),
        colour: "#7e557f"
    }

];


// 03 — EMOTION GALLERY

export const EMOTIONS = [

    {
        id: "serenity",
        name: "Serenity",
        description:
            "Quiet landscapes and moments of stillness.",
        query: "peaceful landscape painting",
        featuredQuery: "water lily pond painting",
        colour: "#728b83",
        icon: "≈"
    },

    {
        id: "joy",
        name: "Joy",
        description:
            "Celebrations, vibrant gardens and playful colours.",
        query: "colourful flower garden painting",
        featuredQuery: "Impressionist flower garden",
        colour: "#c8a34d",
        icon: "☀"
    },

    {
        id: "wonder",
        name: "Wonder",
        description:
            "Vast landscapes and extraordinary natural beauty.",
        query: "mountain landscape painting",
        featuredQuery: "mountain landscape painting",
        colour: "#627d96",
        icon: "✦"
    },

    {
        id: "mystery",
        name: "Mystery",
        description:
            "Moonlit scenes and atmospheric compositions.",
        query: "moonlight landscape painting",
        featuredQuery: "moonlit landscape painting",
        colour: "#555273",
        icon: "☾"
    },

    {
        id: "nostalgia",
        name: "Nostalgia",
        description:
            "Familiar places and memories of another time.",
        query: "village landscape painting",
        featuredQuery: "old village landscape painting",
        colour: "#ad896b",
        icon: "⌛"
    },

    {
        id: "intensity",
        name: "Intensity",
        description:
            "Powerful colours and dramatic natural landscapes.",
        query: "dramatic storm landscape painting",
        featuredQuery: "storm landscape painting",
        colour: "#923e42",
        icon: "✹"
    },

    {
        id: "hope",
        name: "Hope",
        description:
            "Sunrise, renewal and the promise of new beginnings.",
        query: "sunrise landscape painting",
        featuredQuery: "sunrise painting",
        colour: "#d29b69",
        icon: "✧"
    },

    {
        id: "reflection",
        name: "Reflection",
        description:
            "Contemplative scenes and thoughtful compositions.",
        query: "quiet lake landscape painting",
        featuredQuery: "lake reflection painting",
        colour: "#617c91",
        icon: "◉"
    }

];


// 04 — CHROMATIC UNIVERSE

export const COLOURS = [

    {
        id: "red",
        name: "Crimson",
        hex: "#a62d3b",
        query: "red flower painting",
        description:
            "Explore bold reds, expressive flowers and rich compositions."
    },

    {
        id: "orange",
        name: "Amber",
        hex: "#d38a43",
        query: "orange sunset painting",
        description:
            "Discover warm sunsets and glowing landscapes."
    },

    {
        id: "yellow",
        name: "Gold",
        hex: "#c4a34f",
        query: "golden landscape painting",
        description:
            "Explore luminous skies and golden decorative traditions."
    },

    {
        id: "green",
        name: "Emerald",
        hex: "#49775b",
        query: "green forest painting",
        description:
            "Discover forests, gardens and the richness of nature."
    },

    {
        id: "blue",
        name: "Sapphire",
        hex: "#365b9b",
        query: "blue ocean painting",
        description:
            "Explore oceans, expansive skies and tranquil blue themes."
    },

    {
        id: "purple",
        name: "Amethyst",
        hex: "#79558e",
        query: "purple flower painting",
        description:
            "Discover violet flowers and atmospheric compositions."
    },

    {
        id: "pink",
        name: "Rose",
        hex: "#c88f9c",
        query: "pink flower painting",
        description:
            "Explore delicate blossoms and soft colour palettes."
    },

    {
        id: "white",
        name: "Ivory",
        hex: "#e7dfcd",
        query: "white porcelain art",
        description:
            "Discover subtle tones, porcelain and elegant simplicity."
    },

    {
        id: "black",
        name: "Obsidian",
        hex: "#242424",
        query: "black ink landscape drawing",
        description:
            "Explore monochromatic drawings and expressive ink traditions."
    }

];


// 05 — ARTISTIC MOVEMENTS

export const MOVEMENTS = [

    {
        name: "Renaissance",
        query: "Renaissance painting",
        description:
            "Perspective, observation and renewed interest in classical ideas."
    },

    {
        name: "Baroque",
        query: "Baroque painting",
        description:
            "Drama, movement and expressive contrasts of light."
    },

    {
        name: "Romanticism",
        query: "Romantic landscape painting",
        description:
            "Imagination, emotion and the power of nature."
    },

    {
        name: "Impressionism",
        query: "Impressionist painting",
        description:
            "Changing light, visible brushwork and everyday experiences."
    },

    {
        name: "Post-Impressionism",
        query: "Post Impressionist painting",
        description:
            "Expressive colour, structure and personal interpretation."
    },

    {
        name: "Ukiyo-e",
        query: "Japanese ukiyo-e print",
        description:
            "Japanese prints depicting landscapes, theatre and everyday life."
    },

    {
        name: "Mughal Miniature",
        query: "Mughal miniature painting",
        description:
            "Detailed manuscript illustrations and courtly painting traditions."
    },

    {
        name: "Chinese Ink Painting",
        query: "Chinese ink landscape",
        description:
            "Expressive brushwork, landscapes and philosophical reflection."
    },

    {
        name: "Persian Miniature",
        query: "Persian miniature painting",
        description:
            "Intricate illustrations, decorative detail and literary narratives."
    },

    {
        name: "Art Nouveau",
        query: "Art Nouveau decorative art",
        description:
            "Organic forms, flowing lines and decorative craftsmanship."
    },

    {
        name: "Abstract Art",
        query: "abstract painting",
        description:
            "Exploration of colour, shape and composition beyond representation."
    }

];


// 06 — SERENDIPITY DISCOVERY

export const SURPRISE_QUERIES = [

    "Indian miniature painting",

    "Japanese woodblock print",

    "Chinese mountain landscape",

    "Ancient Egyptian ceramics",

    "Persian illuminated manuscript",

    "African woven textile",

    "Oceanian decorative art",

    "American landscape painting",

    "Claude Monet landscape",

    "Vincent van Gogh landscape",

    "Hokusai landscape",

    "Katsushika Hokusai print",

    "Traditional floral embroidery",

    "Islamic geometric ceramics",

    "Medieval botanical illustration",

    "Art Nouveau decorative design",

    "Ancient Greek pottery",

    "Mountain sunrise painting",

    "Moonlit landscape painting",

    "Historical botanical drawing"

];


// 07 — MUSEUM PASSPORT

export const PASSPORT_STAMPS = REGIONS.map(region => ({

    id: region.id,

    name: region.name,

    icon: region.icon,

    colour: region.colour,

    description: `Explore the ${region.name} collection`

}));


// 08 — FEATURED ARTISTS

export const FEATURED_ARTISTS = [

    {
        name: "Claude Monet",
        query: "Claude Monet",
        region: "Europe"
    },

    {
        name: "Vincent van Gogh",
        query: "Vincent van Gogh",
        region: "Europe"
    },

    {
        name: "Katsushika Hokusai",
        query: "Katsushika Hokusai",
        region: "Japan"
    },

    {
        name: "Utagawa Hiroshige",
        query: "Utagawa Hiroshige",
        region: "Japan"
    },

    {
        name: "Raja Ravi Varma",
        query: "Raja Ravi Varma",
        region: "India"
    },

    {
        name: "Abanindranath Tagore",
        query: "Abanindranath Tagore",
        region: "India"
    },

    {
        name: "Shen Zhou",
        query: "Shen Zhou painting",
        region: "China"
    },

    {
        name: "Kamal al-Din Behzad",
        query: "Behzad Persian miniature",
        region: "Persia"
    },

    {
        name: "Thomas Cole",
        query: "Thomas Cole landscape",
        region: "America"
    },

    {
        name: "J. M. W. Turner",
        query: "Turner landscape painting",
        region: "Europe"
    }

];


// 09 — SCHEMATIC WORLD MAP

// A stylized geographical illustration.
// Not intended for geographical measurement.

export const WORLD_MAP = `

<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1000 500"
    role="img"
    aria-label="Stylized world map of artistic regions"
>

    <defs>

        <pattern
            id="atlas-grid"
            width="50"
            height="50"
            patternUnits="userSpaceOnUse"
        >
            <path
                d="M50 0 H0 V50"
                fill="none"
                stroke="currentColor"
                stroke-width="0.5"
                opacity="0.12"
            />
        </pattern>

    </defs>

    <rect
        width="1000"
        height="500"
        fill="url(#atlas-grid)"
    />

    <g
        fill="#c4a36b"
        fill-opacity="0.22"
        stroke="#c4a36b"
        stroke-width="1"
        stroke-opacity="0.55"
        stroke-linejoin="round"
    >

        <!-- North America -->

        <path d="
            M65 90
            L110 65 155 75 195 50
            245 65 275 100 255 130
            230 140 225 170 195 190
            180 220 150 210 140 180
            110 165 95 130 65 120 Z
        "/>

        <!-- Greenland -->

        <path d="
            M290 45
            L335 25 375 45 365 90
            330 110 305 80 Z
        "/>

        <!-- Central America -->

        <path d="
            M175 210
            L195 225 205 245 235 260
            225 270 195 250 180 230 Z
        "/>

        <!-- South America -->

        <path d="
            M230 260
            L275 245 320 275 345 305
            320 345 295 375 280 420
            255 455 245 415 250 380
            230 345 215 310 Z
        "/>

        <!-- Europe -->

        <path d="
            M425 115
            L445 90 475 100 490 70
            515 65 530 100 555 105
            565 135 545 155 515 145
            495 170 475 150 450 160
            430 140 Z
        "/>

        <!-- Africa -->

        <path d="
            M435 185
            L475 165 520 175 555 205
            580 245 550 275 535 320
            505 365 475 350 460 305
            440 270 410 240 415 210 Z
        "/>

        <!-- Asia -->

        <path d="
            M540 95
            L590 65 650 55 715 60
            770 80 825 70 885 95
            925 125 900 155 850 160
            825 185 800 200 770 220
            745 195 715 210 690 180
            655 190 625 165 595 180
            560 145 Z
        "/>

        <!-- Arabian Peninsula -->

        <path d="
            M560 180
            L610 175 640 215 610 250
            580 230 Z
        "/>

        <!-- Indian subcontinent -->

        <path d="
            M655 185
            L700 185 730 210 710 250
            690 280 675 245 Z
        "/>

        <!-- Southeast Asia -->

        <path d="
            M745 215
            L775 225 790 260 820 275
            810 290 780 275 760 245 Z
        "/>

        <!-- Japan -->

        <path d="
            M870 155
            L880 170 865 195 855 185 Z
        "/>

        <!-- Madagascar -->

        <path d="
            M570 320
            L580 345 565 370 555 345 Z
        "/>

        <!-- Pacific Islands -->

        <path d="
            M775 300 L810 295 830 305
            805 315 Z
            M845 300 L865 310 850 320 Z
        "/>

        <!-- Australia -->

        <path d="
            M785 350
            L820 325 860 340 900 355
            920 390 895 420 850 425
            810 410 780 380 Z
        "/>

        <!-- New Zealand -->

        <path d="
            M940 400
            L950 420 935 445 925 430 Z
        "/>

    </g>

    <g
        fill="#c4a36b"
        font-size="10"
        letter-spacing="4"
        opacity="0.65"
        text-anchor="middle"
    >

        <text x="170" y="55">
            AMERICAS
        </text>

        <text x="490" y="45">
            EUROPE
        </text>

        <text x="760" y="45">
            ASIA
        </text>

        <text x="480" y="405">
            AFRICA
        </text>

        <text x="850" y="465">
            OCEANIA
        </text>

    </g>

</svg>

`;


// 10 — COLLECTION UTILITIES

export function getRegion(id) {

    return REGIONS.find(

        region => region.id === id

    ) || null;

}


export function getEra(index) {

    const safeIndex = Math.max(

        0,

        Math.min(

            ERAS.length - 1,

            Number(index) || 0

        )

    );

    return ERAS[safeIndex];

}


export function getEmotion(id) {

    return EMOTIONS.find(

        emotion => emotion.id === id

    ) || null;

}


export function getColour(id) {

    return COLOURS.find(

        colour => colour.id === id

    ) || null;

}


export function getRandomDiscovery() {

    const index = Math.floor(

        Math.random() *

        SURPRISE_QUERIES.length

    );

    return SURPRISE_QUERIES[index];

}


// 11 — ART OF THE DAY

export function getDailyDiscovery() {

    const date = new Date();

    const dayNumber = Math.floor(

        Date.UTC(

            date.getFullYear(),

            date.getMonth(),

            date.getDate()

        ) / 86400000

    );

    const index =

        dayNumber % SURPRISE_QUERIES.length;

    return SURPRISE_QUERIES[index];

}


// 12 — ART DNA IDENTITIES

export const DNA_IDENTITIES = {

    Painting: {

        name: "The Visual Dreamer",

        description:
            "Your saved collection shows an interest in painted worlds, colour and composition.",

        icon: "✦"

    },

    Sculpture: {

        name: "The Form Explorer",

        description:
            "Your collection shows an interest in three-dimensional forms and craftsmanship.",

        icon: "◇"

    },

    Drawing: {

        name: "The Detail Seeker",

        description:
            "Your collection reflects an interest in lines, observation and artistic expression.",

        icon: "✎"

    },

    Print: {

        name: "The Pattern Voyager",

        description:
            "Your collection shows an interest in graphic compositions and printmaking traditions.",

        icon: "❖"

    },

    Photography: {

        name: "The Moment Collector",

        description:
            "Your collection reflects an interest in photographic perspectives and captured moments.",

        icon: "◎"

    },

    Textile: {

        name: "The Heritage Weaver",

        description:
            "Your collection shows an interest in patterns, materials and textile traditions.",

        icon: "✺"

    },

    Ceramic: {

        name: "The Craft Discoverer",

        description:
            "Your collection reflects an interest in decorative objects, materials and craftsmanship.",

        icon: "◈"

    },

    Other: {

        name: "The Curious Collector",

        description:
            "Your collection brings together different forms of artistic expression.",

        icon: "✳"

    }

};


// 13 — ART DNA ANALYSIS

function frequencyAnalysis(artworks, property) {

    const counts = new Map();

    const excluded = [

        "Unclassified",

        "Unknown period",

        "Unknown artist",

        "Unknown creator",

        "Not specified"

    ];

    for (const art of artworks) {

        const value = art[property];

        if (

            !value ||

            excluded.includes(value)

        ) {
            continue;
        }

        counts.set(

            value,

            (counts.get(value) || 0) + 1

        );

    }

    return [...counts.entries()]

        .map(([name, count]) => ({

            name,

            count,

            percentage: Math.round(

                count / artworks.length * 100

            )

        }))

        .sort((a, b) => b.count - a.count);

}


export function analyzeArtDNA(artworks) {

    if (!artworks.length) {

        return null;

    }

    const regions = frequencyAnalysis(

        artworks,

        "region"

    );

    const types = frequencyAnalysis(

        artworks,

        "type"

    );

    const eras = frequencyAnalysis(

        artworks,

        "era"

    );

    const artists = frequencyAnalysis(

        artworks,

        "artist"

    );

    const dominantType =

        types[0]?.name || "Other";

    const identity =

        DNA_IDENTITIES[dominantType] ||

        DNA_IDENTITIES.Other;

    return {

        identity,

        total: artworks.length,

        regions,

        types,

        eras,

        artists,

        dominantRegion:

            regions[0]?.name ||

            "Still exploring",

        dominantType,

        dominantEra:

            eras[0]?.name ||

            "Still exploring",

        diverseRegions: regions.length,

        diverseTypes: types.length,

        preliminary: artworks.length < 5

    };

}


// 14 — LOCAL STORAGE UTILITIES

export const STORAGE_KEYS = {

    favorites: "artvista_v2_favorites",

    passport: "artvista_v2_passport",

    theme: "artvista_v2_theme",

    entrance: "artvista_v2_entrance"

};


export function readStorage(key, fallback) {

    try {

        const stored = localStorage.getItem(key);

        return stored === null

            ? fallback

            : JSON.parse(stored);

    } catch {

        return fallback;

    }

}


export function writeStorage(key, value) {

    try {

        localStorage.setItem(

            key,

            JSON.stringify(value)

        );

        return true;

    } catch {

        return false;

    }

}


// 15 — EXPERIENCE MESSAGES

export const MESSAGES = {

    loading: [

        "Opening the museum archives...",

        "Discovering masterpieces...",

        "Exploring centuries of creativity...",

        "Journeying across cultures...",

        "Curating your experience..."

    ],

    empty: {

        title: "Every journey has another path.",

        description:
            "No eligible artworks were found. Try another artist, region or search term."

    },

    error: {

        title: "The museum doors are temporarily closed.",

        description:
            "The artwork collections could not be reached. Please try again."

    },

    saved: "A masterpiece added to your museum.",

    removed: "Artwork removed from your museum.",

    passport: "A new cultural journey recorded.",

    comparison:
        "First masterpiece selected. Choose another artwork to compare."

};


export function getLoadingMessage() {

    const messages = MESSAGES.loading;

    return messages[

        Math.floor(Math.random() * messages.length)

    ];

}


/* END OF ARTVISTA COLLECTIONS */