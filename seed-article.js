const mongoose = require('mongoose');

// Define Schema roughly to match
const ArticleSchema = new mongoose.Schema({
    title: String,
    slug: String,
    content: String,
    excerpt: String,
    status: { type: String, default: 'draft' },
    publishedAt: Date,
    featuredImage: String,
    viewCount: Number
});

const Article = mongoose.models.Article || mongoose.model('Article', ArticleSchema);

async function seed() {
    try {
        if (!process.env.MONGODB_URI) {
            console.error('MONGODB_URI is missing');
            // fallback for local default
            process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/trendzworld';
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const count = await Article.countDocuments({ status: 'published' });
        console.log(`Found ${count} published articles.`);

        if (count === 0) {
            console.log('Creating dummy article...');
            await Article.create({
                title: 'Test Article for Sidebar',
                slug: 'test-article-sidebar',
                content: '<p>This is a test content.</p>',
                excerpt: 'Testing the sidebar integration.',
                status: 'published',
                publishedAt: new Date(),
                featuredImage: 'https://placehold.co/600x400',
                viewCount: 123
            });
            console.log('Dummy article created.');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
