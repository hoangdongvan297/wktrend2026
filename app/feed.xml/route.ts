import { Feed } from 'feed';
import { getRecentArticles } from '@/app/actions/article-actions';
import { COUNTRIES } from '@/lib/constants';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function GET() {
    const feed = new Feed({
        title: "TrendzWorld - Viral Trends & Analytics",
        description: "Latest viral videos and trending analysis from around the world.",
        id: siteUrl,
        link: siteUrl,
        language: "en",
        image: `${siteUrl}/logo.png`,
        favicon: `${siteUrl}/favicon.ico`,
        copyright: `All rights reserved ${new Date().getFullYear()}, TrendzWorld`,
        updated: new Date(),
        generator: "TrendzWorld Feed Generator",
        feedLinks: {
            json: `${siteUrl}/feed.json`,
            atom: `${siteUrl}/feed.atom`
        },
        author: {
            name: "TrendzWorld Team",
            email: "contact@trendzworld.com",
            link: siteUrl
        }
    });

    // Add Country Trending Pages
    COUNTRIES.forEach(country => {
        feed.addItem({
            title: `Trending Videos in ${country.name}`,
            id: `${siteUrl}/trending/${country.code.toLowerCase()}`,
            link: `${siteUrl}/trending/${country.code.toLowerCase()}`,
            description: `Real-time top trending videos in ${country.name}.`,
            date: new Date(),
        });
    });

    try {
        const recentArticles = await getRecentArticles(10);

        recentArticles.forEach((post: any) => {
            feed.addItem({
                title: post.title,
                id: `${siteUrl}/blog/${post.slug}`,
                link: `${siteUrl}/blog/${post.slug}`,
                description: post.excerpt || post.title,
                date: new Date(post.publishedAt),
                image: post.featuredImage
            });
        });
    } catch (error) {
        console.error('Error adding articles to feed:', error);
    }

    return new Response(feed.rss2(), {
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
        },
    });
}
