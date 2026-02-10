import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import TikTokClientContent from './TikTokClientContent';

export async function generateMetadata(): Promise<Metadata> {
    const title = await getSetting('seo_tiktok_title', 'TikTok Trending Videos, Music & Hashtags | TrendzWorld');
    const description = await getSetting('seo_tiktok_desc', "Discover viral TikTok trends before they peak. Analyze trending videos, popular songs, and rising hashtags.");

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

export default function TikTokPage() {
    return <TikTokClientContent />;
}
