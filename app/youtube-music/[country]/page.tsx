import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import { COUNTRIES } from '@/lib/constants';
import YouTubeMusicClientContent from './YouTubeMusicClientContent';
import AdUnit from '@/components/AdUnit';

type Props = {
    params: Promise<{ country: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { country: countryCode } = await params;
    const country = COUNTRIES.find(c => c.code.toLowerCase() === countryCode.toLowerCase());

    if (!country) return {};

    const siteTitle = await getSetting('site_title', 'TrendzWorld');

    // Fetch SEO templates
    const titleTemplate = await getSetting('seo_country_music_title', 'Top Music in {country} | {site_title}');
    const descTemplate = await getSetting('seo_country_music_desc', 'The hottest music videos trending in {country} right now.');

    // Replace placeholders
    const title = titleTemplate
        .replace(/{country}/g, country.name)
        .replace(/{site_title}/g, siteTitle);

    const description = descTemplate
        .replace(/{country}/g, country.name)
        .replace(/{site_title}/g, siteTitle);

    return {
        title,
        description,
        alternates: {
            canonical: `/youtube-music/${countryCode.toLowerCase()}`,
        }
    };
}

export default async function SectionYouTubeMusicPage({ params }: Props) {
    const { country: countryCode } = await params;
    const country = COUNTRIES.find(c => c.code.toLowerCase() === countryCode.toLowerCase()) || COUNTRIES[0];

    return (
        <div className="min-h-screen">
            <div className="container-custom pt-32 mb-8">
                <AdUnit slot="header" />
            </div>
            <YouTubeMusicClientContent country={country} />
        </div>
    );
}
