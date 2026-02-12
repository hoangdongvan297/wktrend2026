import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import { COUNTRIES } from '@/lib/constants';
import VelocityClientContent from './VelocityClientContent';
import AdUnit from '@/components/AdUnit';

interface Props {
    params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { country: countryCode } = await params;
    const country = COUNTRIES.find(c => c.code.toLowerCase() === countryCode.toLowerCase());

    if (!country) return {};

    const siteTitle = await getSetting('site_title', 'TrendzWorld');

    // Fetch SEO templates
    const titleTemplate = await getSetting('seo_country_velocity_title', 'Velocity Charts: {country} | {site_title}');
    const descTemplate = await getSetting('seo_country_velocity_desc', 'Real-time fastest growing videos in {country}.');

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
            canonical: `/velocity/${countryCode.toLowerCase()}`,
        }
    };
}

export default async function SectionVelocityPage({ params }: Props) {
    const { country: countryCode } = await params;

    // Find country name for display
    const country = COUNTRIES.find(c => c.code.toLowerCase() === countryCode.toLowerCase());
    const countryName = country ? country.name : countryCode.toUpperCase();
    const countryFlag = country ? country.flag : '';

    return (
        <div className="min-h-screen pb-20">
            {/* Hero Section */}
            <div className="relative py-20 mb-12 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-blue-600/10 to-transparent blur-3xl opacity-30" />
                <div className="container-custom relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[11px] font-black uppercase tracking-widest text-white/70 mb-6">
                        <span className="text-lg">{countryFlag}</span>
                        <span>High Velocity Trends: {countryName}</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white mb-6">
                        Velocity <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">Charts</span>
                    </h1>
                    <p className="text-lg text-white/60 max-w-2xl mx-auto font-medium">
                        Real-time fastest growing videos in {countryName}.
                        Updated every 15 minutes.
                    </p>
                </div>
            </div>

            <main className="container-custom">
                <div className="mb-12">
                    <AdUnit slot="header" />
                </div>
                <VelocityClientContent countryCode={countryCode} />
            </main>
        </div>
    );
}
