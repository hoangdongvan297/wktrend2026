/**
 * Clear All Articles
 * Remove all articles from database
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

async function clearAllArticles() {
    try {
        console.log('🗑️  Clearing all articles from database...\\n');

        await dbConnect();

        const result = await Article.deleteMany({});

        console.log(`✅ Deleted ${result.deletedCount} articles\\n`);
        console.log('✨ Database is now empty and ready for fresh articles!\\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

clearAllArticles();
