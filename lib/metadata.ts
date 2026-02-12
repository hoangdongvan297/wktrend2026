import { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const siteName = 'TrendzWorld';
const siteDescription = 'Track viral videos across 30 countries. Analyze growth velocity, discover trending content, and stay ahead of the curve with real-time YouTube analytics.';

export const defaultMetadata: Metadata = {
    title: {
        default: `${siteName} - YouTube Trending Analytics`,
        template: `%s | ${siteName}`,
    },
    description: siteDescription,
    keywords: ['YouTube trending', 'viral videos', 'video analytics', 'trending analysis', 'velocity tracking', 'YouTube statistics'],
    authors: [{ name: 'TrendzWorld Team' }],
    creator: 'TrendzWorld',
    publisher: 'TrendzWorld',
    metadataBase: new URL(siteUrl),
    alternates: {
        canonical: './',
        languages: {
            'en-US': '/en',
            'vi-VN': '/vi',
        },
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: siteUrl,
        siteName,
        title: `${siteName} - YouTube Trending Analytics`,
        description: siteDescription,
        images: [
            {
                url: `${siteUrl}/og-image.jpg`,
                width: 1200,
                height: 630,
                alt: siteName,
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: `${siteName} - YouTube Trending Analytics`,
        description: siteDescription,
        images: [`${siteUrl}/og-image.jpg`],
        creator: '@trendzworld',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
};

/**
 * Generate metadata with Canonical and Alternates
 */
export function getLocalizedMetadata(path: string, locale: string = 'en'): Metadata {
    const baseUrl = siteUrl;
    const fullPath = path.startsWith('/') ? path : `/${path}`;

    return {
        alternates: {
            canonical: `${baseUrl}${fullPath}`,
            languages: {
                'vi': `${baseUrl}/vi${fullPath}`,
                'en': `${baseUrl}/en${fullPath}`,
            },
        },
    };
}

/**
 * Generate metadata for blog articles
 */
export function generateArticleMetadata({
    title,
    description,
    slug,
    publishedAt,
    imageUrl,
}: {
    title: string;
    description: string;
    slug: string;
    publishedAt: string;
    imageUrl?: string;
}): Metadata {
    const url = `${siteUrl}/blog/${slug}`;
    const image = imageUrl || `${siteUrl}/og-image.jpg`;

    return {
        title,
        description,
        alternates: {
            canonical: url,
        },
        openGraph: {
            type: 'article',
            url,
            title,
            description,
            publishedTime: publishedAt,
            images: [
                {
                    url: image,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [image],
        },
    };
}

/**
 * Generate VideoObject structured data
 */
export function generateVideoSchema({
    title,
    description,
    videoId,
    thumbnailUrl,
    uploadDate,
    views,
    duration,
}: {
    title: string;
    description: string;
    videoId: string;
    thumbnailUrl: string;
    uploadDate: string;
    views: number;
    duration?: string;
}) {
    return {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: title,
        description,
        thumbnailUrl,
        uploadDate,
        contentUrl: `https://www.youtube.com/watch?v=${videoId}`,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        duration: duration || 'PT0M0S',
        interactionStatistic: {
            '@type': 'InteractionCounter',
            interactionType: 'http://schema.org/WatchAction',
            userInteractionCount: views,
        },
    };
}

/**
 * Generate Breadcrumb structured data
 */
export function generateBreadcrumbSchema(items: { name: string; item: string }[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: `${siteUrl}${item.item}`,
        })),
    };
}

/**
 * Generate Organization structured data
 */
export function generateOrganizationSchema() {
    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: siteName,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        sameAs: [
            'https://twitter.com/trendzworld',
            'https://github.com/trendzworld',
        ],
    };
}

/**
 * Generate Article structured data
 */
export function generateArticleSchema({
    title,
    description,
    slug,
    publishedAt,
    modifiedAt,
    imageUrl,
}: {
    title: string;
    description: string;
    slug: string;
    publishedAt: string;
    modifiedAt?: string;
    imageUrl?: string;
}) {
    const url = `${siteUrl}/blog/${slug}`;
    const image = imageUrl || `${siteUrl}/og-image.jpg`;

    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        image,
        datePublished: publishedAt,
        dateModified: modifiedAt || publishedAt,
        author: {
            '@type': 'Person',
            name: 'TrendzWorld Editorial',
        },
        publisher: {
            '@type': 'Organization',
            name: siteName,
            logo: {
                '@type': 'ImageObject',
                url: `${siteUrl}/logo.png`,
            },
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': url,
        },
    };
}

/**
 * Generate WebSite structured data (with Search Box)
 */
export function generateWebSiteSchema() {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteName,
        url: siteUrl,
        potentialAction: {
            '@type': 'SearchAction',
            target: {
                '@type': 'EntryPoint',
                urlTemplate: `${siteUrl}/search?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
        }
    };
}

/**
 * Generate Person structured data (for Billionaires)
 */
export function generatePersonSchema({
    name,
    image,
    jobTitle,
    description,
    netWorth,
    nationality
}: {
    name: string;
    image?: string;
    jobTitle?: string;
    description?: string;
    netWorth?: string;
    nationality?: string;
}) {
    return {
        '@type': 'Person',
        name,
        image,
        jobTitle,
        description,
        netWorth: netWorth ? {
            '@type': 'MonetaryAmount',
            currency: 'USD',
            value: netWorth
        } : undefined,
        nationality: nationality ? {
            '@type': 'Country',
            name: nationality
        } : undefined
    };
}

/**
 * Generate ItemList structured data (for Lists/Rankings)
 */
export function generateItemListSchema(items: any[], name: string) {
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: item
        }))
    };
}
