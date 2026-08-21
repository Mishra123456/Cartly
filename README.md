<div align="center">

# 🛒 Cartly — Voice-Command Shopping Assistant

An intelligent, voice-first shopping assistant built with React, TypeScript, TailwindCSS, and modern Web APIs.

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38BDF8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

</div>

---

## 🌟 Overview

**Cartly** transforms standard e-commerce grocery management into an effortless, hands-free conversational experience. Powered by real-time speech recognition, natural language processing (NLP), Web Audio API spectrum analysis, and dynamic financial optimization, Cartly allows users to build, manage, and optimize shopping lists using natural voice commands across multiple languages.

---

## ✨ Key Features & Capabilities

### 🎙️ 1. Multilingual Speech Recognition & NLP Parser
* **Real-time Speech Streaming:** Seamless Web Speech API integration with transcript streaming, interim feedback, and automatic speech timeout handling.
* **Hinglish & Multilingual Grammar Support:** Custom NLP translation engine parsing English, Hinglish (*doodh, tamatar, pyaz, chawal, tel, anda*), and Spanish.
* **Complex Command Parsing:** Automatically extracts item names, quantity metrics (`2 bottles`, `3 packets`, `1 kg`), brand names (`Sensodyne`, `Amul`, `Colgate`), and numeric budget bounds (*"under 100"*).

### 🌊 2. 60fps Real-Time Web Audio Spectrum Visualizer
* Captures raw microphone audio via `getUserMedia` and feeds it through an `AudioContext` + `AnalyserNode` DSP pipeline.
* Renders a glowing 28-bar radial audio spectrum around the central voice orb in real-time at 60fps using `requestAnimationFrame`.

### 🔊 3. Talk-Back Voice Assistant (Text-to-Speech)
* Native `window.speechSynthesis` voice feedback for every interaction.
* Announces item additions, removal confirmations, recipe summaries, budget overflow warnings, and cart savings out loud.

### 💰 4. Voice-Activated Budget Tracker
* Set spending limits directly via voice commands (*"Set budget to 500"* or *"Limit my spending to 1000"*).
* Features a dynamic color-coded budget utilization bar (Green → Amber → Red) and hard protection preventing accidental overspending.

### 🏷️ 5. Smart Cart Savings Optimizer
* **Voice Trigger:** *"Optimize cart"* or *"Save me money"*.
* **1-to-1 Product Noun Isolation:** Strictly compares items against cheaper substitutes of the **exact same product type** (e.g. *Almond Milk* → *Full Cream Milk*, *Sensodyne* → *Colgate Toothpaste*).
* Automatically calculates financial diffs, updates the cart, and announces total money saved.

### 🍳 6. Generic Voice-Driven Recipe Mode
* **Voice Trigger:** *"I want to make maggie"*, *"Cook pancakes"*, *"Build biryani"*, *"Recipe for pasta"*.
* Dynamically extracts the meal query, resolves required ingredients from live catalog data, pushes items to the shopping list, and opens the list UI automatically.

### 🥬 7. Automated Department Categorization & Smart Suggestions
* Shopping list items automatically group into departments (*Produce, Dairy, Pantry, Bakery, Beverages, Personal Care*).
* Smart suggestion engine scores products based on purchase frequency, recency analytics, seasonal tags, and substitutes.

---

## 🏗️ System Architecture & Data Flow

```mermaid
flowchart TD
    A[User Speech / Audio Input] --> B[Web Speech API]
    A --> C[Web Audio API DSP Pipeline]
    C --> D[60fps Radial Audio Visualizer]
    B --> E[NLP Normalizer & Intent Engine]
    E --> F[Command Executor & State Dispatcher]
    F --> G[Zustand Persistent Cart Store]
    F --> H[Zustand Catalog & History Store]
    F --> I[Talk-Back Text-to-Speech Synth]
    G --> J[Dynamic Glassmorphic UI Views]
```

---

## 🛠️ Tech Stack & Dependencies

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Core Framework** | React 18 + TypeScript | UI component model & strict type safety |
| **Build System** | Vite 5 | Fast HMR & production bundle optimization |
| **State Management** | Zustand + Middleware | Persisted local state & decoupled store modules |
| **Styling & Design** | TailwindCSS | Modern spatial glassmorphism & custom utility tokens |
| **Speech Input** | Web Speech API | Native SpeechRecognition browser integration |
| **Audio Processing** | Web Audio API | AudioContext + AnalyserNode frequency DSP |
| **Speech Output** | Web Speech Synthesis | Text-To-Speech audio feedback |
| **Routing** | React Router v6 | Client-side routing with future flag compatibility |
| **Icons** | Lucide React | Modern crisp SVG vector icons |

---

## 📂 Project Directory Structure

```
Voice_Commanding/
├── public/                  # Public assets
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AudioVisualizer.tsx   # 60fps radial waveform spectrum ring
│   │   ├── BottomNav.tsx         # Floating bottom glass nav pill
│   │   ├── Layout.tsx            # Dynamic island top bar & shell wrapper
│   │   ├── ProductCard.tsx       # Catalog product card component
│   │   └── ToastStack.tsx        # Interactive notification toast stack
│   ├── data/                # Mock data & fallback catalogs
│   │   ├── mockData.ts           # Rich grocery catalog & purchase history
│   │   └── mockRecipes.ts        # Helper exports
│   ├── hooks/               # Custom React hooks
│   │   ├── useAudioAnalyser.ts   # Web Audio API mic spectrum hook
│   │   ├── useCommandExecutor.ts # Command execution & TTS logic
│   │   └── useVoiceRecognition.ts# Web Speech API streaming hook
│   ├── pages/               # Application view routes
│   │   ├── Discover.tsx          # Store catalog & search page
│   │   ├── History.tsx           # Purchase history analytics page
│   │   ├── Home.tsx              # Voice Orb landing page
│   │   └── ShoppingList.tsx      # Categorized list & budget tracker
│   ├── store/               # Zustand state modules
│   │   ├── useCartStore.ts       # Cart state & optimizeCart engine
│   │   └── useProductStore.ts    # Product catalog & API store
│   ├── types/               # TypeScript definitions
│   │   └── index.ts              # Intent types & NLP interfaces
│   ├── utils/               # Logic utilities
│   │   ├── nlp.ts                # Intent parsing & Hinglish dictionary
│   │   └── recipeResolver.ts     # Domain-aware dish ingredient resolver
│   ├── App.tsx              # Main Router setup
│   ├── index.css            # Spatial glassmorphic CSS rules
│   └── main.tsx             # Application mount entry point
├── package.json             # Dependencies & build scripts
├── tailwind.config.js       # Tailwind theme extensions
└── vite.config.ts           # Vite build pipeline configuration
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18.0 or higher)
* **npm** (v9.0 or higher)
* **Recommended Browser:** Google Chrome or Microsoft Edge (for native Web Speech API support)

### Installation & Execution

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mishra123456/Cartly.git
   cd Cartly
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```

4. **Open in Browser:**
   Navigate to `http://localhost:5173` to test the application locally.

5. **Build for Production:**
   ```bash
   npm run build
   ```

---

## 🌐 Live API & Catalog Unification

Cartly automatically fetches live real-world products from `https://dummyjson.com/products` on app initialization and merges them with the internal grocery catalog (`mockData.ts`). This ensures seamless performance whether searching for live items or specialized local products (*Amul Milk, Paneer, Sensodyne, Basmati Rice*).

---

## 📄 License

This project is open-source under the **MIT License**. Built as a technical showcase project.
