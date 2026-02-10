
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined in .env.local');
    process.exit(1);
}

const settingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    group: { type: String, required: true, index: true },
    description: { type: String }
}, { timestamps: true });

const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);

async function seedSEOExtra() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected.');

        const seoSettings = [
            // Home
            {
                key: 'seo_home_title',
                value: 'TrendzWorld - Global Trending Analytics & Viral Videos',
                group: 'seo',
                description: 'SEO Title for the Homepage'
            },
            {
                key: 'seo_home_desc',
                value: 'Discover what is trending worldwide. Real-time analytics for YouTube, TikTok, Spotify, and more. Track viral videos and rising stars.',
                group: 'seo',
                description: 'SEO Description for the Homepage'
            },
            // Billionaires
            {
                key: 'seo_billionaires_title',
                value: 'Real-Time Billionaire Rankings & Wealth Tracker | TrendzWorld',
                group: 'seo',
                description: 'SEO Title for Billionaires Page'
            },
            {
                key: 'seo_billionaires_desc',
                value: 'Track the world\'s wealthiest individuals in real-time. Forbes data integration with country-specific rankings and wealth analysis.',
                group: 'seo',
                description: 'SEO Description for Billionaires Page'
            },
            // Apple Music
            {
                key: 'seo_apple_music_title',
                value: 'Apple Music Top 100 Charts & Rankings | TrendzWorld',
                group: 'seo',
                description: 'SEO Title for Apple Music Page'
            },
            {
                key: 'seo_apple_music_desc',
                value: 'Explore the top 100 songs on Apple Music. Daily updates for global and country-specific charts.',
                group: 'seo',
                description: 'SEO Description for Apple Music Page'
            },
            // Spotify
            {
                key: 'seo_spotify_title',
                value: 'Spotify Top 50 Global & Viral Charts | TrendzWorld',
                group: 'seo',
                description: 'SEO Title for Spotify Page'
            },
            {
                key: 'seo_spotify_desc',
                value: 'Stream the most popular songs on Spotify. Real-time popularity scores and viral hits from around the globe.',
                group: 'seo',
                description: 'SEO Description for Spotify Page'
            },
            // TikTok
            {
                key: 'seo_tiktok_title',
                value: 'TikTok Trending Videos, Music & Hashtags | TrendzWorld',
                group: 'seo',
                description: 'SEO Title for TikTok Page'
            },
            {
                key: 'seo_tiktok_desc',
                value: 'Discover viral TikTok trends before they peak. Analyze trending videos, popular songs, and rising hashtags.',
                group: 'seo',
                description: 'SEO Description for TikTok Page'
            },
            // Blog
            {
                key: 'seo_blog_title',
                value: 'Latest Trends, News & Viral Reports | TrendzWorld',
                group: 'seo',
                description: 'SEO Title for Blog Page'
            },
            {
                key: 'seo_blog_desc',
                value: 'In-depth analysis of internet trends, viral case studies, and platform updates. Stay ahead of the curve.',
                group: 'seo',
                description: 'SEO Description for Blog Page'
            }
        ];

        console.log('🌱 Seeding Extra SEO Settings...');

        for (const setting of seoSettings) {
            await Setting.findOneAndUpdate(
                { key: setting.key },
                {
                    value: setting.value,
                    group: setting.group,
                    description: setting.description
                },
                { upsert: true, new: true }
            );
            console.log(`   ✨ Set ${setting.key}`);
        }

        console.log('✅ SEO Extra Seeding Completed.');
    } catch (error) {
        console.error('❌ Seeding Error:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected.');
    }
}

seedSEOExtra();
