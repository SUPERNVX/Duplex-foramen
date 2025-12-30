# Duplex Foramen - Double Slit Experiment

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)

**Duplex Foramen** is an interactive, web-based simulation of the famous **Young's Double Slit Experiment**. This project visualizes one of the most fundamental mysteries of quantum mechanics: the wave-particle duality of matter and the observer effect.

## 🚀 Technologies Used

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22b5bf?style=for-the-badge&logo=recharts&logoColor=white)
![i18next](https://img.shields.io/badge/i18next-26A69A?style=for-the-badge&logo=i18next&logoColor=white)

## 🧪 Simulation Features

This application allows users to manipulate the physical parameters of the experiment and observe real-time results.

### 1. Simulation Modes
- **🌊 Wave Mode**: Visualizes the interference pattern created by wavefronts passing through two slits. Shows the theoretical intensity distribution curve.
- **⚫ Particle Mode**: Simulates individual particles (electrons/photons) being fired at the screen.
    - **Unobserved**: Particles land individually but miraculously build up the same interference pattern as waves over time.
    - **Observed**: Turning on the "Detector" collapses the wave function. Particles behave like classical matter, forming two distinct clumps aligned with the slits (No interference).

### 2. Interactive Controls
- **Slit Distance (d)**: Adjust the separation between the two slits.
- **Wavelength (λ)**: Change the frequency/color of the wave.
- **Intensity/Speed**: Control the amplitude of waves or the firing rate of particles.
- **Observer Toggle**: Switch the detector on/off to see the "Collapse of the Wave Function".
- **Pause/Resume**: Freeze the simulation to analyze the current state.

### 3. Visualizations
- **Main Canvas**: Real-time animation of waves or particles traveling from source to screen.
- **Detector Screen**: A visual representation of where particles impact the detection plate.
- **Intensity Graph**:
    - *Wave Mode*: Displays the theoretical mathematical probability curve ($cos^2$ interference $\times$ $sinc^2$ diffraction).
    - *Particle Mode*: Displays the actual histogram of particle hits.

### 4. Internationalization (i18n)
Full language support for:
- 🇺🇸 English
- 🇧🇷 Portuguese (Português)
- 🇷🇺 Russian (Русский)

## 📦 Installation & Setup

To run this project locally, follow these steps:

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/duplex-foramen.git
   cd duplex-foramen
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 to view it in the browser.

4. **Build for production**
   ```bash
   npm run build
   ```

## 📐 Physics Behind the Simulation

The simulation uses approximations of the physical equations for interference and diffraction:

- **Interference**: $I \propto \cos^2(\frac{\pi d y}{L \lambda}\u0029$
- **Diffraction**: $I \propto \text{sinc}^2(\frac{\pi a y}{L \lambda}\u0029$

Where:
- $d$: Distance between slits
- $a$: Width of the slits
- $\lambda$: Wavelength
- $L$: Distance to screen
- $y$: Position on the screen

## 🚀 Deployment

This project is configured for automatic deployment via **GitHub Actions**.
Any push to the `main` branch will trigger a build and deploy the application to **GitHub Pages**.

---

*Created by Nicolas*