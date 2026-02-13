import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import BillionairesClientContent from './BillionairesClientContent';
import { getBillionaires, type Billionaire } from '@/app/actions/billionaires-actions';
import { generateItemListSchema, generatePersonSchema } from '@/lib/metadata';
import StructuredData from '@/components/StructuredData';

export async function generateMetadata(): Promise<Metadata> {
    const title = await getSetting('seo_billionaires_title', 'Real-Time Billionaire Rankings & Wealth Tracker | TrendzWorld');
    const description = await getSetting('seo_billionaires_desc', "Track the world's wealthiest individuals in real-time. Forbes data integration with country-specific rankings and wealth analysis.");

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

export default async function BillionairesPage() {
    // 1. Fetch initial data on server for SEO
    const billionaires = await getBillionaires('global');

    // 2. Generate Schema
    const itemListSchema = generateItemListSchema(
        billionaires.slice(0, 10).map((b: Billionaire) => generatePersonSchema({
            name: b.name,
            image: b.image,
            netWorth: b.netWorth,
            nationality: b.country,
            description: `${b.name} is the #${b.rank} richest person in the world with a net worth of ${b.netWorth}. Source: ${b.source}.`
        })),
        "Real-Time Billionaire Rankings"
    );

    return (
        <>
            <StructuredData data={itemListSchema} />
            <BillionairesClientContent initialData={billionaires} />
        </>
    );
}
