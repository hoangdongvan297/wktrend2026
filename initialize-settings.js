const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env.production' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wktrend';

const settingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    group: { type: String, required: true },
    description: String,
}, { timestamps: true });

const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);

const defaultSettings = [
    // General
    { key: 'site_name', value: 'WKTrend', group: 'general', description: 'Website Name' },
    { key: 'site_tagline', value: 'Global Trending Analytics & Viral Videos', group: 'general', description: 'Website Tagline' },
    { key: 'contact_email', value: 'admin@wktrend.com', group: 'general', description: 'Contact Email' },
    { key: 'footer_text', value: '© 2026 WKTrend. All rights reserved.', group: 'general', description: 'Footer Copyright Text' },
    { key: 'site_logo', value: '/logo.png', group: 'general', description: 'Site Logo URL' },
    { key: 'site_favicon', value: '/favicon.ico', group: 'general', description: 'Site Favicon URL' },

    // Appearance
    { key: 'primary_color', value: '#3b82f6', group: 'appearance', description: 'Primary Brand Color (Hex)' },
    { key: 'accent_color', value: '#8b5cf6', group: 'appearance', description: 'Accent Color (Hex)' },
    { key: 'dark_mode_enabled', value: 'true', group: 'appearance', description: 'Enable Dark Mode by default' },
    { key: 'glassmorphism_intensity', value: 'moderate', group: 'appearance', description: 'Glassmorphism Style (low/moderate/high)' },

    // SEO
    { key: 'meta_title_template', value: '{title} | {site_name}', group: 'seo', description: 'SEO Title Template' },
    { key: 'meta_description_default', value: 'Discover what is trending worldwide. Real-time analytics for YouTube, TikTok, Spotify, and more.', group: 'seo', description: 'Default Meta Description' },
    { key: 'google_analytics_id', value: '', group: 'seo', description: 'Google Analytics ID (G-XXXXXXXXXX)' },
    { key: 'google_site_verification', value: '', group: 'seo', description: 'Google Search Console Verification Code' },
    { key: 'custom_head_scripts', value: '<!-- Add your custom scripts (Pixel, GTM, etc.) here -->', group: 'seo', description: 'Scripts injected at the start of <body>' },
    { key: 'robots_txt', value: 'User-agent: *\nAllow: /', group: 'seo', description: 'Contents of robots.txt' },

    // Social
    { key: 'social_facebook', value: 'https://facebook.com/wktrend', group: 'social', description: 'Facebook URL' },
    { key: 'social_twitter', value: 'https://twitter.com/wktrend', group: 'social', description: 'Twitter URL' },
    { key: 'social_instagram', value: '', group: 'social', description: 'Instagram URL' },
    { key: 'social_youtube', value: '', group: 'social', description: 'YouTube Channel URL' },
    { key: 'social_tiktok', value: '', group: 'social', description: 'TikTok Profile URL' },
    { key: 'og_image_default', value: '/og-image.jpg', group: 'social', description: 'Default Open Graph Image' },

    // System
    { key: 'maintenance_mode', value: 'false', group: 'system', description: 'Enable maintenance mode (site-wide)' },
    { key: 'items_per_page', value: '20', group: 'system', description: 'Default number of items per page in listings' },
    { key: 'ai_auto_tagging', value: 'true', group: 'system', description: 'Enable AI automatic tagging for new videos' },
];

async function initializeSettings() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected.');

        for (const s of defaultSettings) {
            await Setting.findOneAndUpdate(
                { key: s.key },
                s,
                { upsert: true, new: true }
            );
            console.log(`✨ Seeded: ${s.key}`);
        }

        console.log('🎉 System settings initialized successfully!');
    } catch (error) {
        console.error('❌ Error initializing settings:', error);
    } finally {
        await mongoose.disconnect();
    }
}

initializeSettings();
