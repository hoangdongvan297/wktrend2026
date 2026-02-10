/**
 * Remove ALL Articles with External Images
 * Comprehensive cleanup of via.placeholder and unsplash URLs
 */

import dbConnect from './lib/db/mongodb';
import Article from './models/Article';

async function removeAllExternalImages() {
    try {
        console.log('🧹 Removing ALL articles with external images...\\n');

        await dbConnect();

        // Find all articles with external images
        const problematicArticles = await Article.find({
            $or: [
                { featuredImage: { $regex: /via\.placeholder/i } },
                { featuredImage: { $regex: /unsplash/i } },
                { featuredImage: { $regex: /http/i } }, // Any external URL
                { coverImage: { $regex: /via\.placeholder/i } },
                { coverImage: { $regex: /unsplash/i } },
                { coverImage: { $regex: /http/i } },
                { image: { $regex: /via\.placeholder/i } },
                { image: { $regex: /unsplash/i } },
                { image: { $regex: /http/i } }
            ]
        }).select('title slug featuredImage coverImage image');

        console.log(`⚠️  Found ${problematicArticles.length} articles with external images:\\n`);

        problematicArticles.forEach((article, index) => {
            console.log(`${index + 1}. "${article.title}"`);
            console.log(`   Slug: ${article.slug}`);
            console.log(`   featuredImage: ${article.featuredImage || 'N/A'}`);
            console.log(`   coverImage: ${article.coverImage || 'N/A'}`);
            console.log(`   image: ${article.image || 'N/A'}`);
            console.log('');
        });

        if (problematicArticles.length > 0) {
            // Delete ALL articles with external images
            const deleteResult = await Article.deleteMany({
                $or: [
                    { featuredImage: { $regex: /via\.placeholder/i } },
                    { featuredImage: { $regex: /unsplash/i } },
                    { featuredImage: { $regex: /http/i } },
                    { coverImage: { $regex: /via\.placeholder/i } },
                    { coverImage: { $regex: /unsplash/i } },
                    { coverImage: { $regex: /http/i } },
                    { image: { $regex: /via\.placeholder/i } },
                    { image: { $regex: /unsplash/i } },
                    { image: { $regex: /http/i } }
                ]
            });

            console.log(`🗑️  Deleted ${deleteResult.deletedCount} articles with external images\\n`);
        }

        // Show remaining articles
        const remaining = await Article.find({}).select('title featuredImage');
        console.log(`📊 Remaining articles: ${remaining.length}\\n`);

        remaining.forEach((article, index) => {
            console.log(`${index + 1}. "${article.title}" - ${article.featuredImage || 'NO IMAGE'}`);
        });

        console.log('\\n✨ Cleanup complete!\\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

removeAllExternalImages();
