import { MetadataRoute } from 'next';
import { COUNTRIES } from '@/lib/constants';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

type SitemapVideo = {
    videoId: string;
    title: string;
    lastSeenTrending?: Date;
};

// Helper to create SEO-friendly slug
function createVideoSlug(title: string, videoId: string): string {
    const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .substring(0, 100); // Limit length
    return `${slug}-${videoId}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const lastModified = new Date();

    // 1. Core Pages
    const routes = [
        '',
        '/velocity',
        '/youtube-music',
        '/apple-music',
        '/tiktok',
        '/spotify',
        '/blog',
        '/billionaires',
    ].map((route) => ({
        url: `${siteUrl}${route}`,
        lastModified,
        changeFrequency: 'daily' as const,
        priority: route === '' ? 1 : 0.8,
    }));

    // 2. Programmatic SEO: Country Pages (Infrastructure)
    // 2. Programmatic SEO: Country Pages (Infrastructure)
    const countryRoutes = COUNTRIES.flatMap((c) => [
        {
            url: `${siteUrl}/trending/${c.code.toLowerCase()}`,
            lastModified,
            changeFrequency: 'hourly' as const,
            priority: 0.8,
        },
        {
            url: `${siteUrl}/velocity/${c.code.toLowerCase()}`,
            lastModified,
            changeFrequency: 'hourly' as const,
            priority: 0.8,
        },
        {
            url: `${siteUrl}/youtube-music/${c.code.toLowerCase()}`,
            lastModified,
            changeFrequency: 'daily' as const,
            priority: 0.7,
        }
    ]);

    // 3. Blog Articles
    let blogRoutes: MetadataRoute.Sitemap = [];

    try {
        const { default: Article } = await import('@/models/Article');
        const { default: dbConnect } = await import('@/lib/db/mongodb');

        await dbConnect();

        const publishedArticles = await Article.find({ status: 'published' })
            .select('slug updatedAt publishedAt')
            .limit(10000)
            .sort({ publishedAt: -1 })
            .lean();

        blogRoutes = publishedArticles.map((article) => ({
            url: `${siteUrl}/blog/${article.slug}`,
            lastModified: article.updatedAt || article.publishedAt || lastModified,
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        }));
    } catch (error) {
        console.error('Error generating blog sitemap:', error);
    }

    // 4. Video URLs from cache (last 30 days trending)
    let videoRoutes: MetadataRoute.Sitemap = [];

    try {
        const { default: VideoCacheDetails } = await import('@/models/VideoCacheDetails');
        const { default: dbConnect } = await import('@/lib/db/mongodb');

        await dbConnect();

        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

        const recentVideos = await VideoCacheDetails.find({
            lastSeenTrending: { $gte: thirtyDaysAgo }
        })
            .select('videoId title lastSeenTrending')
            .limit(5000) // Google sitemap limit is 50,000 URLs
            .sort({ lastSeenTrending: -1 })
            .lean();

        videoRoutes = (recentVideos as SitemapVideo[]).map((video) => {
            const slug = createVideoSlug(video.title, video.videoId);
            return {
                url: `${siteUrl}/video/${slug}`,
                lastModified: video.lastSeenTrending || lastModified,
                changeFrequency: 'weekly' as const,
                priority: 0.6,
            };
        });

        console.log(`✓ Added ${videoRoutes.length} video URLs to sitemap`);
    } catch (error) {
        console.error('Error generating video sitemap:', error);
        // Continue without video URLs if there's an error
    }

    return [...routes, ...countryRoutes, ...blogRoutes, ...videoRoutes];
}
