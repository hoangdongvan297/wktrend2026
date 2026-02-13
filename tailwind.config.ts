import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                'neon-pink': '#ff006e',
                'neon-blue': '#00f5ff',
                'neon-purple': '#8338ec',
                'neon-green': '#06ffa5',
                'neon-yellow': '#ffbe0b',
                // Social Brand Colors
                'youtube-red': '#FF0000',
                'facebook-blue': '#1877F2',
                'tiktok-black': '#000000',
                'tiktok-cyan': '#00f2ea',
                'tiktok-pink': '#ff0050',
                'instagram-purple': '#833AB4',
                'instagram-pink': '#C13584',
                'instagram-orange': '#F77737',
            },
            backgroundImage: {
                'social-gradient': 'linear-gradient(to right, #FF0000, #F77737, #C13584, #833AB4, #1877F2, #00f2ea)',
            },
            borderRadius: {
                '3xl': '24px',
                '4xl': '32px',
            },
        },
    },
    plugins: [],
};

export default config;
