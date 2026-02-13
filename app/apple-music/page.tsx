import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import AppleMusicClientContent from './AppleMusicClientContent';

export async function generateMetadata(): Promise<Metadata> {
    const title = await getSetting('seo_apple_music_title', 'Apple Music Top 100 Charts & Rankings | TrendzWorld');
    const description = await getSetting('seo_apple_music_desc', "Explore the top 100 songs on Apple Music. Daily updates for global and country-specific charts.");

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

export default function AppleMusicPage() {
    return <AppleMusicClientContent />;
}
