/**
 * Update Article Images to Use Local Placeholders
 * Fixes broken Unsplash images by replacing with local SVG placeholders
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

async function updateArticleImages() {
    try {
        console.log('🔧 Updating article images to use local placeholders...\\n');

        await dbConnect();
        console.log('✅ Connected to MongoDB\\n');

        // Update all articles to use local placeholder
        const result = await Article.updateMany(
            {}, // Match all articles
            {
                $set: {
                    featuredImage: '/placeholder.svg'
                }
            }
        );

        console.log(`✅ Updated ${result.modifiedCount} articles`);
        console.log('\\n📝 All articles now use /placeholder.svg for featured images');
        console.log('\\n✨ Fix complete! No more broken Unsplash images.\\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating articles:', error);
        process.exit(1);
    }
}

updateArticleImages();
