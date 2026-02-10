import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import { getArticlesAction } from '@/app/actions/blog-actions';
import BlogContent from './BlogContent';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const title = await getSetting('seo_blog_title', 'Latest Trends, News & Viral Reports | TrendzWorld');
    const description = await getSetting('seo_blog_desc', "In-depth analysis of internet trends, viral case studies, and platform updates. Stay ahead of the curve.");

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: 'website',
        }
    };
}

export default async function BlogPage() {
    const allArticles = await getArticlesAction(10);

    return <BlogContent allArticles={allArticles || []} />;
}
