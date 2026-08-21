# Cartly — Voice-Command Shopping Assistant

A voice-based shopping list manager with smart suggestions, built as a technical assessment for the Software Engineer position.

## Features

* **Voice Input & NLP:** Add items, set quantities, remove items, and search using natural language (e.g. "Add 2 bottles of water", "Find me toothpaste under 5", "Alternatives to milk").
* **Multilingual Support:** Supports voice commands in English (US/IN), Hindi, and Spanish.
* **Smart Suggestions:** Leverages purchase history data to recommend products you are running low on, seasonal items, and smart substitutes.
* **Shopping List Management:** Automatically groups your shopping list by category (Dairy, Produce, etc.) and allows granular quantity management.
* **Voice-Activated Search & Filtering:** Filter the store inventory by price and brand via voice commands.

## Tech Stack

* **React 18** (Vite)
* **TypeScript**
* **Zustand** (State management & Persistence)
* **Tailwind CSS** (Styling & Animations)
* **Web Speech API** (Voice Recognition)

## Running Locally

1. `npm install`
2. `npm run dev`
3. Open `http://localhost:5173` in a Chromium-based browser (Chrome/Edge) for the best Web Speech API experience.

## Approach

Please see the 200-word write-up submitted via email for a detailed explanation of the architecture and approach.
