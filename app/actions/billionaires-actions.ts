'use server';

export interface Billionaire {
    rank: number;
    name: string;
    netWorth: string;
    change: string;
    age: string;
    source: string;
    country: string;
    image?: string;
}

import dbConnect from '@/lib/db/mongodb';
import BillionaireModel, { IBillionaire } from '@/models/Billionaire';
import { scrapeForbesBillionaires } from '@/lib/scrapers/forbes-scraper';

export async function getBillionaires(country?: string): Promise<Billionaire[]> {
    try {
        await dbConnect();

        // Try fetching from DB first
        let billionaires = await BillionaireModel.find().sort({ rank: 1 }).lean();

        // If DB is empty, use cached data as fallback or initial load
        if (billionaires.length === 0) {
            console.log('Database empty, triggering initial scrape...');
            await updateBillionairesDataAction();
            billionaires = await BillionaireModel.find().sort({ rank: 1 }).lean();
        }

        const data = JSON.parse(JSON.stringify(billionaires)) as Billionaire[];

        if (!country || country === 'World') {
            return data;
        }

        return data.filter(b => b.country.toLowerCase() === country.toLowerCase());
    } catch (error) {
        console.error('Error fetching billionaires:', error);
        return [];
    }
}

export async function getAvailableCountries(): Promise<string[]> {
    try {
        await dbConnect();
        const countries = await BillionaireModel.distinct('country');
        return ['World', ...countries.sort()];
    } catch (error) {
        return ['World'];
    }
}

export async function updateBillionairesDataAction() {
    try {
        await dbConnect();
        const data = await scrapeForbesBillionaires();

        if (data.length > 0) {
            // Bulk upsert to keep it efficient
            const ops = data.map(b => ({
                updateOne: {
                    filter: { name: b.name },
                    update: { $set: { ...b, lastUpdated: new Date() } },
                    upsert: true
                }
            }));

            await BillionaireModel.bulkWrite(ops);
            return { success: true, count: data.length };
        }
        return { success: false, error: 'No data scraped' };
    } catch (error: any) {
        console.error('Failed to update billionaires data:', error);
        return { success: false, error: error.message || 'Internal server error' };
    }
}
