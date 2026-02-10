import { Metadata } from 'next';
import { getSetting } from '@/lib/cms';
import BillionairesClientContent from './BillionairesClientContent';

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

export default function BillionairesPage() {
    return <BillionairesClientContent />;
}
