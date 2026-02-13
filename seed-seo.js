const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('Please define the MONGODB_URI environment variable');
    process.exit(1);
}

const settingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    group: { type: String, required: true },
    description: String,
}, { timestamps: true });

const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);

const seoSettings = [
    {
        key: 'seo_country_trending_title',
        value: 'Trending in {country} | {site_title}',
        group: 'seo',
        description: 'Meta Title for Trending Country Pages. Variables: {country}, {site_title}',
    },
    {
        key: 'seo_country_trending_desc',
        value: 'Explore the most viral and trending YouTube videos in {country}. Updated hourly with real-time velocity scores and daily rankings.',
        group: 'seo',
        description: 'Meta Description for Trending Country Pages. Variables: {country}, {site_title}',
    },
    {
        key: 'seo_country_velocity_title',
        value: 'Velocity Charts: {country} | {site_title}',
        group: 'seo',
        description: 'Meta Title for Velocity Country Pages. Variables: {country}, {site_title}',
    },
    {
        key: 'seo_country_velocity_desc',
        value: 'Real-time fastest growing videos in {country}. Detect viral trends before they peak.',
        group: 'seo',
        description: 'Meta Description for Velocity Country Pages. Variables: {country}, {site_title}',
    },
    {
        key: 'seo_country_music_title',
        value: 'Top Music in {country} | {site_title}',
        group: 'seo',
        description: 'Meta Title for YouTube Music Country Pages. Variables: {country}, {site_title}',
    },
    {
        key: 'seo_country_music_desc',
        value: 'The hottest music videos trending in {country} right now. Official music videos and live performances.',
        group: 'seo',
        description: 'Meta Description for YouTube Music Country Pages. Variables: {country}, {site_title}',
    }
];

async function seed() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        for (const setting of seoSettings) {
            await Setting.findOneAndUpdate(
                { key: setting.key },
                setting,
                { upsert: true, new: true }
            );
            console.log(`Updated setting: ${setting.key}`);
        }

        console.log('SEO Settings seeded successfully');
    } catch (error) {
        console.error('Error seeding settings:', error);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
