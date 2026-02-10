
import mongoose from 'mongoose';

// Hardcoded URI
const MONGODB_URI = 'mongodb://127.0.0.1:27017/trendzworld';

// Models
import Article from './models/Article';
import Menu from './models/Menu';
import Setting from './models/Setting';
import APIKey from './models/APIKey';

async function seedData() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data (optional, but safe for initial seed)
        // await Article.deleteMany({});
        // await Menu.deleteMany({});
        // await Setting.deleteMany({});
        // await APIKey.deleteMany({});

        // Seed Menus
        const existingMenu = await Menu.findOne({ location: 'header' });
        if (!existingMenu) {
            await Menu.create({
                name: 'Main Menu',
                location: 'header',
                isActive: true,
                items: [
                    { label: 'Home', href: '/', order: 0 },
                    { label: 'Blog', href: '/blog', order: 1 },
                    { label: 'Trending', href: '/trending', order: 2 },
                ]
            });
            console.log('Seeded Header Menu');
        }

        const existingFooterMenu = await Menu.findOne({ location: 'footer' });
        if (!existingFooterMenu) {
            await Menu.create({
                name: 'Footer Menu',
                location: 'footer',
                isActive: true,
                items: [
                    { label: 'Privacy Policy', href: '/privacy', order: 0 },
                    { label: 'Terms of Service', href: '/terms', order: 1 },
                    { label: 'Contact', href: '/contact', order: 2 },
                ]
            });
            console.log('Seeded Footer Menu');
        }

        // Seed Settings
        const defaultSettings = [
            { key: 'site_name', value: 'TrendzWorld', group: 'general', description: 'Website Name' },
            { key: 'site_description', value: 'Discover the latest viral trends from around the world.', group: 'general', description: 'SEO Description' },
            { key: 'contact_email', value: 'admin@trendzworld.com', group: 'general', description: 'Contact Email' },
            { key: 'social_facebook', value: 'https://facebook.com/trendzworld', group: 'social', description: 'Facebook URL' },
            { key: 'social_twitter', value: 'https://twitter.com/trendzworld', group: 'social', description: 'Twitter URL' },
        ];

        for (const setting of defaultSettings) {
            const exists = await Setting.findOne({ key: setting.key });
            if (!exists) {
                await Setting.create(setting);
                console.log(`Seeded Setting: ${setting.key}`);
            }
        }

        // Seed API Key (Placeholder)
        const existingKey = await APIKey.findOne({});
        if (!existingKey) {
            await APIKey.create({
                name: 'Demo Key',
                key: 'AIzaSyDemoKeyPlaceholder123456',
                provider: 'youtube',
                quotaLimit: 10000,
                quotaUsed: 0,
                isActive: true,
            });
            console.log('Seeded Demo API Key');
        }

        // Seed Sample Article
        const existingArticle = await Article.findOne({});
        if (!existingArticle) {
            await Article.create({
                title: 'Welcome to TrendzWorld',
                slug: 'welcome-to-trendzworld',
                content: '<p>Welcome to the new TrendzWorld admin panel. This is a sample article.</p>',
                excerpt: 'This is a sample article to demonstrate the blog functionality.',
                featuredImage: 'https://images.unsplash.com/photo-1499750310159-5254f412c2de?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80',
                category: 'News',
                tags: ['welcome', 'update'],
                author: 'Admin',
                status: 'published',
                publishedAt: new Date(),
                metaTitle: 'Welcome to TrendzWorld',
                metaDescription: 'Welcome to the new TrendzWorld admin panel.',
                viewCount: 125,
            });
            console.log('Seeded Sample Article');
        }

        console.log('Database seeding completed.');

    } catch (error) {
        console.error('Error seeding data:', error);
    } finally {
        await mongoose.disconnect();
    }
}

seedData();
