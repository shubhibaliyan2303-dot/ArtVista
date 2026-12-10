# ArtVista

### The World Is Your Museum

ArtVista is an interactive digital museum designed to make art discovery more immersive, accessible and culturally diverse.

Rather than presenting artworks through a conventional gallery, ArtVista allows users to explore art through geography, history, emotions, colours and personal preferences.

## Motivation

Traditional online art galleries often focus on searching and displaying artworks.

I wanted to explore how UI/UX design and technology could transform artwork discovery into a more engaging and personalized experience while representing different artistic traditions across the world.

## Key Features

### The Grand Entrance
A cinematic museum entrance with elegant typography, geometric animations and a distinctive visual identity.

### Art Atlas
An interactive, stylized world map featuring nine cultural and geographical collections:

- India
- China
- Japan
- Africa
- Europe
- Egypt
- Persia
- The Americas
- Oceania

### Time Machine
An interactive historical timeline that allows users to discover artworks across seven historical periods.

### Emotion Gallery
Explore artworks through eight curated emotional themes, including serenity, joy, wonder, mystery and nostalgia.

### Chromatic Universe
Discover artworks through nine colour-inspired search themes.

### Global Discovery
Search artworks from multiple public collections using artist names, regions, art forms and historical periods.

### Masterpiece Studio
An immersive artwork viewer featuring:

- Artwork enlargement
- Zoom controls
- Historical and cultural metadata
- Source attribution
- Side-by-side artwork comparison

### Art Connections
Discover related artworks through similarities in artists, regions, art forms and historical periods.

### My Museum
Create a personal collection by saving favourite artworks.

### Art DNA
A dynamic artistic preference profile generated through statistical analysis of saved artwork metadata.

### Museum Passport
Collect digital cultural stamps by successfully exploring regional artwork collections.

### Serendipity
Discover unexpected artworks through randomized selection.

### Art of the Day
Explore a different artistic discovery theme each day.

### Gallery Mode
A distraction-reduced interface focused on artwork exploration.

## UI/UX Design Philosophy

ArtVista follows a cinematic and editorial museum-inspired design language.

### Colour Palette

| Colour | Hex Code |
|--------|----------|
| Obsidian | #10100e |
| Antique Gold | #c4a36b |
| Ivory | #f1e9d9 |
| Burgundy | #792f3e |

### Typography

- Cormorant Garamond
- DM Sans

### Design Principles

- Visual hierarchy
- Consistent design language
- Immersive storytelling
- Progressive discovery
- Responsive layouts
- Personalized exploration
- Meaningful interactive feedback
- Accessible navigation
- Graceful error handling

## Technologies Used

- HTML5
- CSS3
- JavaScript ES6+
- REST APIs
- SVG
- Browser Local Storage
- Fetch API
- Intersection Observer API
- AbortController

## Artwork Sources

ArtVista integrates two public artwork sources:

### The Metropolitan Museum of Art

https://www.metmuseum.org/

Provides artwork images and historical metadata through its public collection API.

### Wikimedia Commons

https://commons.wikimedia.org/

Provides public-domain and openly licensed images from diverse international collections.

ArtVista includes artwork source information, licensing details and links to original records.

Artwork rights remain with their respective rights holders.

## Project Structure

    ArtVista/
    |
    |-- index.html
    |-- style.css
    |-- museum-api.js
    |-- collections.js
    |-- experiences.js
    |-- script.js
    |-- README.md
    |
    |-- assets/

### File Responsibilities

| File | Purpose |
|------|---------|
| index.html | Website structure |
| style.css | Design system and responsive layouts |
| museum-api.js | API integration and artwork processing |
| collections.js | Curated collections and preference analysis |
| experiences.js | Interactive experiences |
| script.js | Main application controller |
| README.md | Project documentation |

## Application Architecture

    User Interface
          |
    Main Application Controller
          |
    -------------------------------
    |              |              |
    Museum API     Collections    Experiences
    |              |              |
    Met Museum     Curated Data   Local Storage
    Wikimedia

## Technical Concepts Explored

- Asynchronous JavaScript
- API integration
- Modular programming
- Data normalization
- Metadata classification
- Duplicate detection
- Request caching
- Concurrent requests
- Search pagination
- Error handling
- Lazy loading
- Persistent browser storage
- Rule-based recommendation
- Frequency analysis
- Responsive web design

## How to Run Locally

### Requirements

- A modern web browser
- Python 3
- Internet connection

### Step 1

Open the ArtVista project folder in VS Code.

### Step 2

Open the integrated terminal.

### Step 3

Start a local development server:

    python -m http.server 8000 --bind 127.0.0.1

### Step 4

Open the following address in your browser:

    http://localhost:8000

No private API keys or additional Python packages
are required.

## Limitations

- Artwork availability depends on external APIs.
- Search quality depends on available metadata.
- Cultural classification uses keyword-based rules.
- Emotion and colour discovery use curated search
  themes rather than computer vision.
- Art DNA is a rule-based preference summary,
  not a trained machine learning model.
- The world map is a stylized illustration.
- Personal collections are stored locally in the
  browser rather than synchronized across devices.
- Formal usability testing is still required.

## Future Improvements

- Computer vision-based colour extraction
- Semantic artwork search
- Embedding-based artwork recommendations
- Additional international museum integrations
- Multilingual support
- Personalized virtual exhibitions
- User accounts and cloud synchronization
- Improved accessibility through usability testing
- More comprehensive cultural representation

## Learning Experience

Through ArtVista, I explored how frontend development,
API integration, data processing and UI/UX principles
can work together to create an interactive digital
experience.

This project helped me understand that effective
design is not only about visual appearance but also
about usability, accessibility, performance and
meaningful user interactions.

The project was developed with the help of AI
guidance and online learning resources.

## Developer

Shubhi Baliyan

B.Tech Computer Science and Engineering
(Artificial Intelligence and Machine Learning)

## Project Status

Development prototype — testing and refinement
in progress.

---

### ArtVista

Humanity. History. Imagination.

The World Is Your Museum.