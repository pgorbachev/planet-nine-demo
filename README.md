# Planet 9 Visual Sandbox

A real-time, interactive visualization of the hypothetical "Planet 9" influence on Trans-Neptunian Objects (TNOs). Built with **Vite**, **TypeScript**, and **HTML5 Canvas**.

![Planet 9 Sandbox Screenshot](https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Planet_nine_artistic_conception.jpg/640px-Planet_nine_artistic_conception.jpg) 
*(Note: Placeholder image, run the app to see the live simulation!)*

## 🔭 Overview

This is a "Toy Model" designed to visually demonstrate the concept of **Orbital Clustering**. It allows users to observe how a massive, distant perturber (Planet 9) could "shepherd" the orbits of smaller bodies into alignment over time.

### The Visual Guide (Legend)
*   **☀️ Sun (Center)**: The yellow dot in the absolute center.
*   **🔵 Neptune's Orbit (Blue Ring)**: The solid blue circle near the center. This defines the scale of the *known* Solar System (~30 AU radius). Earth's orbit would be invisible inside the central pixel at this scale.
*   **⚪ Small Bodies (TNOs)**: Hundreds of grey/white dots representing the Kuiper Belt and Scattered Disc objects.
*   **🟣 Planet 9 (Large Orbit)**: The large, eccentric, slowly moving body (orange/purple glow) on the outskirts. Its orbit is roughly 400-800 AU.

## ✨ Features

*   **Performance-First Rendering**: Custom Canvas 2D engine capable of animating 2000+ bodies smoothly.
*   **Visual Flair**: Motion trails, parallax starfield, and glowing effects.
*   **Interactive Controls**:
    *   **Influence Slider**: Increase the gravitational "shepherding" force.
    *   **Presets**: One-click setups for "Calm", "Strong Prediction", and "Chaotic" scenarios.
*   **Real-time Metrics**: Live calculation of the **Clustering R** metric (vector sum length) to quantify orbital alignment.

## 🚀 Getting Started

### Prerequisites
*   Node.js (v16+)
*   npm

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/pgorbachev/planet-nine-demo.git
    cd planet-nine-demo
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```
    Open `http://localhost:5173` in your browser.

## 🎮 How to Use

1.  **Play/Pause**: Toggle the simulation time.
2.  **Navigation**:
    *   **Pan**: Click and drag anywhere on the background.
    *   **Zoom**: Scroll wheel (zoom focuses on screen center).
    *   **Reset View**: Returns camera to default scale.
3.  **Experiment**:
    *   Click **"Strong"** preset to see the clustering effect in action. Watch the **Clustering R** value rise as orbits align.
    *   Move the **Influence** slider manually to see subtle effects.
    *   Increase **Noise** to simulate scattering events.

## 🛠 Tech Stack

*   **Vite**: Fast build tool and dev server.
*   **TypeScript**: Type-safe logic for orbital mechanics.
*   **HTML5 Canvas**: Low-level 2D rendering for maximum performance with many particles.
*   **Vanilla CSS**: Glassmorphism UI overlay.

## 📐 The Physics (Toy Model)
This is not an N-Body gravity simulation. It uses parametric evolution:
*   Orbits are fixed ellipses ($a, e$) that precess over time ($\omega$).
*   **Influence**: A simple nudging force updates the Longitude of Perihelion ($\varpi$) of each body based on the `Influence` parameter, pulling them towards a stable alignment anti-aligned with Planet 9.

## License

MIT
