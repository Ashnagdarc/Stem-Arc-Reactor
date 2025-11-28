# Particle Sphere Animation

A premium, interactive 3D particle sphere demo built with **Next.js 15**, **React Three Fiber**, and **Tailwind CSS**.

![Particle Sphere Demo](./public/og-image.png)

## ✨ Features

- **Interactive 3D Visualization**: A rotating sphere composed of thousands of particles with dynamic color gradients.
- **Orbiting Rings**: Animated particle rings orbiting the central sphere.
- **Real-time Controls**: Adjust rotation speed and particle colors via a glassmorphic control panel.
- **Dark/Light Mode**: Fully supported dark mode with system preference detection.
- **Responsive Design**: Optimized for all screen sizes with a mobile-friendly UI.
- **SEO Optimized**: Includes proper metadata, Open Graph tags, and semantic HTML.
- **High Performance**: Uses `Float32Array` for efficient particle rendering and standard Three.js optimizations.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **3D Engine**: [Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Font**: [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)
- **Icons**: Heroicons (SVG)

## 🚀 Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```

3.  **Open in Browser**:
    Navigate to [http://localhost:3000](http://localhost:3000).

## 📁 Project Structure

- `components/ParticleSphere.tsx`: Main 3D scene, logic, and UI controls.
- `components/ThemeToggle.tsx`: Dark mode toggle component.
- `app/layout.tsx`: Root layout with SEO metadata and font configuration.
- `app/globals.css`: Global styles and Tailwind imports.
- `tailwind.config.js`: Tailwind configuration (custom colors, dark mode).

## 🎨 Customization

You can tweak the following constants in `components/ParticleSphere.tsx` to change the initial look:

- `NUM_POINTS`: Number of particles in the sphere.
- `MIN_RADIUS` / `MAX_RADIUS`: Size of the sphere.
- `DEPTH`: Depth of the particle field.

## 📄 License

MIT
