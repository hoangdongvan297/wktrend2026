import { COUNTRIES } from '@/lib/constants';
import { getTrendingVideosAction } from '@/app/actions/video-actions';
import CountryVideoList from '@/components/CountryVideoList';
import AdUnit from '@/components/AdUnit';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { generateBreadcrumbSchema } from '@/lib/metadata';
import StructuredData from '@/components/StructuredData';

interface Props {
    params: Promise<{ country: string }>;
}

import { getSetting } from '@/lib/cms';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { country: countryCode } = await params;
    const country = COUNTRIES.find(c => c.code.toLowerCase() === countryCode.toLowerCase());

    if (!country) return {};

    const siteTitle = await getSetting('site_title', 'TrendzWorld');

    // Fetch SEO templates
    const titleTemplate = await getSetting('seo_country_trending_title', 'Trending in {country} | {site_title}');
    const descTemplate = await getSetting('seo_country_trending_desc', 'Explore the most viral and trending YouTube videos in {country}.');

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
            canonical: `/trending/${countryCode.toLowerCase()}`,
        }
    };
}

export default async function CountryTrendingPage({ params }: Props) {
    const { country: countryCode } = await params;
    const country = COUNTRIES.find(c => c.code.toLowerCase() === countryCode.toLowerCase());

    if (!country) notFound();

    // Fetch initial data (All categories)
    const { videos, error } = await getTrendingVideosAction(country.code, '0');

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: 'Home', item: '/' },
        { name: 'Trending', item: '/' },
        { name: country.name, item: `/trending/${countryCode.toLowerCase()}` },
    ]);

    return (
        <div className="min-h-screen pb-20">
            <StructuredData data={breadcrumbSchema} />

            {/* Massive Hero Section */}
            <div className="relative pt-32 pb-16 overflow-hidden">
                {/* Glossy Background Elements */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-gray-200/50 via-gray-100/50 to-transparent dark:from-white/5 dark:via-white/2 dark:to-transparent blur-3xl -z-10" />

                <div className="container-custom relative z-10">
                    <div className="flex flex-col items-center text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/5 dark:bg-white/10 border border-black/5 dark:border-white/10 backdrop-blur-md text-[11px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-300 mb-8">
                            <span className="text-lg">{country.flag}</span>
                            <span>Regional Trends: {country.name}</span>
                        </div>

                        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter text-gray-900 dark:text-white mb-6 leading-[0.9]">
                            Trending in <br className="hidden md:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-purple-600 dark:from-red-500 dark:to-purple-500">
                                {country.name}
                            </span>
                        </h1>

                        <p className="text-xl md:text-2xl text-gray-500 dark:text-gray-400 max-w-3xl mx-auto font-medium leading-relaxed">
                            Live YouTube rankings and viral intelligence for {country.name}.
                            <br className="hidden md:block" />
                            Updated hourly with real-time velocity scores.
                        </p>
                    </div>
                </div>
            </div>

            {/* Header Ad Slot */}
            <div className="container-custom mb-12">
                <AdUnit slot="header" />
            </div>

            {/* Video List with Sticky Category Bar */}
            <div className="container-custom pb-20">
                <CountryVideoList
                    initialVideos={videos || []}
                    countryCode={country.code}
                    initialCategory="0"
                />
            </div>
        </div>
    );
}

// Pre-generate popular countries for static optimization
export async function generateStaticParams() {
    return COUNTRIES.slice(0, 10).map((c) => ({
        country: c.code.toLowerCase(),
    }));
}
