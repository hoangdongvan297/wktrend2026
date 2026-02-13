import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import SpotifyClientContent from './SpotifyClientContent';
import AdUnit from '@/components/AdUnit';

export async function generateMetadata(): Promise<Metadata> {
    const title = await getSetting('seo_spotify_title', 'Spotify Top 50 Global & Viral Charts | TrendzWorld');
    const description = await getSetting('seo_spotify_desc', "Stream the most popular songs on Spotify. Real-time popularity scores and viral hits from around the globe.");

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

export default function SpotifyPage() {
    return (
        <div className="min-h-screen">
            <div className="container-custom pt-32 mb-8">
                <AdUnit slot="header" />
            </div>
            <SpotifyClientContent />
        </div>
    );
}
