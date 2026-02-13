import { getTrendingVideosAction } from '@/app/actions/video-actions';
import { getRecentArticles } from '@/app/actions/article-actions';

export const dynamic = 'force-dynamic';

export async function GET() {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    // Fetch top 10 trending videos for US as a global sample
    const { videos } = await getTrendingVideosAction('US');
    const recentVideos = videos.slice(0, 10);

    // Fetch top 10 recent articles
    const recentArticles = await getRecentArticles(10);

    const items = [
        ...recentArticles.map((article: any) => ({
            title: article.title,
            link: `${siteUrl}/blog/${article.slug}`,
            description: `Read our latest article: ${article.title}`,
            pubDate: new Date(article.publishedAt).toUTCString(),
            guid: `${siteUrl}/blog/${article.slug}`,
        })),
        ...recentVideos.map((video: any) => ({
            title: video.snippet.title,
            link: `${siteUrl}/video/${video.id}`,
            description: video.snippet.description.substring(0, 200) + '...',
            pubDate: new Date(video.snippet.publishedAt).toUTCString(),
            guid: `${siteUrl}/video/${video.id}`,
        })),
    ];

    // Sort combined items by pubDate descending
    items.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

    const rssXml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>TrendzWorld - Global Viral Trends</title>
  <link>${siteUrl}</link>
  <description>Real-time YouTube Trending Analytics &amp; Viral Velocity Tracking</description>
  <language>en-us</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
  ${items
            .map(
                (item) => `
  <item>
    <title><![CDATA[${item.title}]]></title>
    <link>${item.link}</link>
    <description><![CDATA[${item.description}]]></description>
    <pubDate>${item.pubDate}</pubDate>
    <guid isPermaLink="true">${item.guid}</guid>
  </item>`
            )
            .join('')}
</channel>
</rss>`;

    return new Response(rssXml, {
        headers: {
            'Content-Type': 'application/xml',
            'Cache-Control': 's-maxage=3600, stale-while-revalidate',
        },
    });
}
