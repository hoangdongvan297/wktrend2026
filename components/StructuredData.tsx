interface StructuredDataProps {
    data: Record<string, unknown>;
}

export default function StructuredData({ data }: StructuredDataProps) {
    const jsonLd = {
        '@context': 'https://schema.org',
        ...data,
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
}
