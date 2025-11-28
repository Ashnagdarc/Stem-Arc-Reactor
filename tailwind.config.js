/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class', // enable class based dark mode
    content: [
        './app/**/*.{js,ts,jsx,tsx}',
        './components/**/*.{js,ts,jsx,tsx}',
        './pages/**/*.{js,ts,jsx,tsx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: 'hsl(260, 80%, 60%)',
                secondary: 'hsl(190, 70%, 55%)',
                accent: 'hsl(45, 100%, 70%)',
            },
            backdropBlur: {
                xs: '2px',
                sm: '4px',
                md: '8px',
                lg: '12px',
            },
        },
    },
    plugins: [],
};
