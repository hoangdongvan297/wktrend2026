const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Manually parse .env.local
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
}

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Parsed MONGODB_URI:', MONGODB_URI);

if (!MONGODB_URI) {
    console.error('MONGODB_URI is not defined in .env.local');
    process.exit(1);
}

// Define schemas locally to avoid TS compilation issues in simple script
const SettingSchema = new mongoose.Schema({
    key: String,
    value: mongoose.Schema.Types.Mixed,
    group: String,
    description: String
}, { timestamps: true });

const MenuSchema = new mongoose.Schema({
    name: String,
    location: String,
    items: Array,
    isActive: Boolean
}, { timestamps: true });

const Setting = mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
const Menu = mongoose.models.Menu || mongoose.model('Menu', MenuSchema);

async function seed() {
    try {
        console.log('Attempting to connect to MongoDB...');
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('Connected to MongoDB successfully');

        // 1. Initial Settings
        const initialSettings = [
            { key: 'site_title', value: 'TrendzWorld', group: 'general', description: 'Main title of the website' },
            { key: 'site_tagline', value: 'Viral Intelligence', group: 'general', description: 'Tagline shown in logos and footer' },
            { key: 'contact_email', value: 'contact@trendzworld.com', group: 'general' },
            { key: 'social_youtube', value: '#', group: 'social' },
            { key: 'social_instagram', value: '#', group: 'social' },
            { key: 'social_github', value: '#', group: 'social' },
            { key: 'social_telegram', value: '#', group: 'social' },
        ];

        for (const s of initialSettings) {
            await Setting.findOneAndUpdate({ key: s.key }, s, { upsert: true });
        }
        console.log('Settings seeded');

        // 2. Initial Menus
        const headerMenu = {
            name: 'Primary Header Menu',
            location: 'header',
            isActive: true,
            items: [
                { label: 'Trending', href: '/', icon: 'Flame', color: 'text-red-500' },
                { label: 'Velocity', href: '/velocity', icon: 'TrendingUp', color: 'text-purple-500' },
                { label: 'YT Music', href: '/youtube-music', icon: 'Play', color: 'text-red-600' },
                { label: 'Apple Music', href: '/apple-music', icon: 'Music2', color: 'text-pink-500' },
                { label: 'TikTok', href: '/tiktok', icon: 'Music2', color: 'text-cyan-500' },
                { label: 'Spotify', href: '/spotify', icon: 'Music2', color: 'text-green-500' },
                { label: 'News', href: '/blog', icon: 'FileText', color: 'text-blue-400' },
            ]
        };

        const footerPlatform = {
            name: 'Footer Platform Menu',
            location: 'footer',
            isActive: true,
            items: [
                { label: 'YouTube Trending', href: '/' },
                { label: 'Velocity Charts', href: '/velocity' },
                { label: 'Blog & News', href: '/blog' },
                { label: 'Viral Reports', href: '#' },
            ]
        };

        await Menu.findOneAndUpdate({ name: headerMenu.name }, headerMenu, { upsert: true });
        await Menu.findOneAndUpdate({ name: footerPlatform.name }, footerPlatform, { upsert: true });

        console.log('Menus seeded');

        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
}

seed();
