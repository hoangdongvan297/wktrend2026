/**
 * Remove Test Articles and Fix All Images
 * Removes "Final Test Post" and ensures all articles use local placeholders
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

async function cleanupArticles() {
    try {
        console.log('🧹 Cleaning up articles and fixing images...\\n');

        await dbConnect();
        console.log('✅ Connected to MongoDB\\n');

        // Remove "Final Test Post" if it exists
        const deleteResult = await Article.deleteMany({
            title: { $regex: /final test post/i }
        });
        console.log(`🗑️  Deleted ${deleteResult.deletedCount} test articles`);

        // Update ALL articles to use local placeholder
        // This catches any articles that were added after the first fix
        const updateResult = await Article.updateMany(
            {
                $or: [
                    { featuredImage: { $regex: /via\.placeholder/i } },
                    { featuredImage: { $regex: /unsplash/i } },
                    { featuredImage: null },
                    { featuredImage: '' }
                ]
            },
            {
                $set: {
                    featuredImage: '/placeholder.svg'
                }
            }
        );

        console.log(`✅ Updated ${updateResult.modifiedCount} articles to use /placeholder.svg`);

        // Show final count
        const totalArticles = await Article.countDocuments();
        console.log(`\\n📊 Total articles in database: ${totalArticles}`);
        console.log('\\n✨ Cleanup complete! All articles now use local placeholders.\\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error cleaning up articles:', error);
        process.exit(1);
    }
}

cleanupArticles();
