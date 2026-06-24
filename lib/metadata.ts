import { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
const siteName = process.env.NEXT_PUBLIC_APP_NAME || 'TrendzWorld';
const siteDescription = 'Track viral videos, creator momentum, music charts, and global trend velocity with daily editorial analysis and real-time discovery tools.';

export const defaultMetadata: Metadata = {
    title: {
        default: `${siteName} - Global Trend Intelligence`,
        template: `%s`,
    },
    description: siteDescription,
    keywords: ['YouTube trending', 'viral videos', 'trend analysis', 'AI trend discovery', 'creator analytics', 'music charts', 'velocity tracking'],
    authors: [{ name: 'TrendzWorld Editorial Team', url: siteUrl }],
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
        title: `${siteName} - Global Trend Intelligence`,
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
        title: `${siteName} - Global Trend Intelligence`,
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
export function getLocalizedMetadata(path: string): Metadata {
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
    tags,
}: {
    title: string;
    description: string;
    slug: string;
    publishedAt: string;
    imageUrl?: string;
    tags?: string[];
}): Metadata {
    const url = `${siteUrl}/blog/${slug}`;
    const image = imageUrl || `${siteUrl}/og-image.jpg`;

    return {
        title: `${title} | ${siteName}`,
        description,
        keywords: tags,
        alternates: {
            canonical: url,
        },
        openGraph: {
            type: 'article',
            url,
            title,
            description,
            publishedTime: publishedAt,
            authors: [`${siteUrl}/about`],
            section: tags?.[0],
            tags,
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
        '@type': 'NewsMediaOrganization',
        name: siteName,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        description: siteDescription,
        sameAs: [
            'https://twitter.com/trendzworld',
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
    authorName,
    category,
    keywords,
    wordCount,
}: {
    title: string;
    description: string;
    slug: string;
    publishedAt: string;
    modifiedAt?: string;
    imageUrl?: string;
    authorName?: string;
    category?: string;
    keywords?: string[];
    wordCount?: number;
}) {
    const url = `${siteUrl}/blog/${slug}`;
    const image = imageUrl || `${siteUrl}/og-image.jpg`;

    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description,
        image,
        datePublished: publishedAt,
        dateModified: modifiedAt || publishedAt,
        inLanguage: 'en-US',
        isAccessibleForFree: true,
        articleSection: category,
        keywords,
        wordCount,
        author: {
            '@type': 'Organization',
            name: authorName || 'TrendzWorld Editorial Team',
            url: `${siteUrl}/about`,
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

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
            },
        })),
    };
}

export function generateEmbeddedVideoSchema({
    videoId,
    name,
    description,
}: {
    videoId: string;
    name: string;
    description: string;
}) {
    return {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name,
        description,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        contentUrl: `https://www.youtube.com/watch?v=${videoId}`,
        uploadDate: new Date().toISOString(),
        publisher: {
            '@type': 'Organization',
            name: siteName,
            logo: {
                '@type': 'ImageObject',
                url: `${siteUrl}/logo.png`,
            },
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
export function generateItemListSchema(items: unknown[], name: string) {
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
