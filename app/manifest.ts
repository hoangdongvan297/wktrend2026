import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'WKTrend - Global Viral Trends',
        short_name: 'WKTrend',
        description: 'Track viral videos across 30 countries. Analyze growth velocity and discover trending content.',
        start_url: '/',
        display: 'standalone',
        background_color: '#000000',
        theme_color: '#ef4444',
        icons: [
            {
                src: '/favicon.ico',
                sizes: 'any',
                type: 'image/x-icon',
            }
        ],
    };
}
