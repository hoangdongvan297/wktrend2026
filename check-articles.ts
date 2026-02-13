/**
 * Check Database Articles
 * List all articles and their featured images
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

async function checkArticles() {
    try {
        console.log('🔍 Checking all articles in database...\\n');

        await dbConnect();

        const articles = await Article.find({}).select('title featuredImage slug');

        console.log(`📊 Found ${articles.length} articles:\\n`);

        articles.forEach((article, index) => {
            console.log(`${index + 1}. "${article.title}"`);
            console.log(`   Slug: ${article.slug}`);
            console.log(`   Image: ${article.featuredImage || 'NO IMAGE'}`);
            console.log('');
        });

        // Check for problematic images
        const problematic = articles.filter(a =>
            a.featuredImage && (
                a.featuredImage.includes('via.placeholder') ||
                a.featuredImage.includes('unsplash')
            )
        );

        if (problematic.length > 0) {
            console.log(`\\n⚠️  Found ${problematic.length} articles with external images:`);
            problematic.forEach(a => {
                console.log(`   - "${a.title}": ${a.featuredImage}`);
            });
        } else {
            console.log('\\n✅ All articles use local placeholders!');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkArticles();
