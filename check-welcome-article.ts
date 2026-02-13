/**
 * Check Welcome to TrendzWorld Article
 * Inspect all fields to find the via.placeholder URL
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

async function checkWelcomeArticle() {
    try {
        console.log('🔍 Checking "Welcome to TrendzWorld" article...\\n');

        await dbConnect();

        const article = await Article.findOne({
            slug: 'welcome-to-trendzworld'
        });

        if (!article) {
            console.log('❌ Article not found!');
            process.exit(1);
        }

        console.log('📄 Article found!\\n');
        console.log('Full article data:');
        console.log(JSON.stringify(article, null, 2));

        // Check all image-related fields
        console.log('\\n🖼️  Image fields:');
        console.log(`   featuredImage: ${article.featuredImage || 'NOT SET'}`);
        console.log(`   coverImage: ${article.coverImage || 'NOT SET'}`);
        console.log(`   image: ${article.image || 'NOT SET'}`);
        console.log(`   thumbnail: ${article.thumbnail || 'NOT SET'}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkWelcomeArticle();
