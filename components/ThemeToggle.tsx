"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
    const [isDark, setIsDark] = useState<boolean>(false);

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDark) {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
    }, [isDark]);

    const toggle = () => setIsDark((prev) => !prev);

    return (
        <button
            onClick={toggle}
            className="fixed top-4 right-4 z-20 rounded-full bg-white/20 dark:bg-black/20 px-3 py-1 text-sm text-white backdrop-blur-sm hover:bg-white/30 dark:hover:bg-black/30 transition"
            aria-label="Toggle dark mode"
        >
            {isDark ? "Light Mode" : "Dark Mode"}
        </button>
    );
}
