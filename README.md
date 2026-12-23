# The Midnight Pantry

An interactive recipe binder that brings the feel of a well-used cookbook to the web. The idea is simple: a place to collect recipes, photographs, and the little notes that make a dish your own.

**Designed by Pester Mbhetse**

[Open the live demo](https://midnight-pantry.sleekwaterbuck512.chatgpt.site)

## What it does

- Open the cover, turn pages, fan out the binder, and drag to change the viewing angle.
- Find recipes by name or ingredient.
- Add or edit recipes with ingredients, instructions, serving sizes and photographs.
- Keep personal cooking notes on individual recipe pages.
- Browse on a phone or desktop, with keyboard navigation and support for reduced motion.

## Running locally

Clone the repository and start a local web server:

```bash
git clone https://github.com/Pestingo/Midnight-Pantry.git
cd Midnight-Pantry
python -m http.server 8000
```

Open `http://localhost:8000` in your browser. No build step, database, API key or package installation is needed.

## Inside the project

| File         | Purpose                                                   |
| ------------ | --------------------------------------------------------- |
| `index.html` | Binder layout, navigation, and recipe dialogs             |
| `style.css`  | Visual design, responsive layout, and CSS 3D transforms   |
| `app.js`     | Recipe data, page interactions, editing, and persistence  |
| `images/`    | Illustrative food photography for the four sample recipes |

The binder uses plain HTML, CSS and JavaScript. Changes are stored in the browser with localStorage; each visitor has their own copy of the recipes and notes. There is no account system or cross-device sync. Uploaded photos are resized on-device to keep storage manageable. Clearing browser storage will remove personal additions.

## Design notes

Inspired by physical recipe notebooks and the interactive Night Kitchen Binder concept from [MotionSites](https://motionsites.ai/design/night-kitchen-binder). This is an original implementation rather than a copy of the template. The sample food photographs are AI-generated illustrations.

A possible next step is an ingredient-based AI recipe assistant, with a backend for optional recipe syncing.
