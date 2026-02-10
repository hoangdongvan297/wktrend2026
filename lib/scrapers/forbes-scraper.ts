import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'data', 'scraper-debug.log');

function logDebug(message: string) {
    const timestamp = new Date().toISOString();
    const formatted = `[${timestamp}] ${message}\n`;
    fs.appendFileSync(LOG_FILE, formatted);
    console.log(message);
}

export interface ForbesBillionaire {
    rank: number;
    name: string;
    netWorth: string;
    change: string;
    age: string;
    source: string;
    country: string;
    image?: string;
}

export async function scrapeForbesBillionaires(): Promise<ForbesBillionaire[]> {
    const url = 'https://www.forbes.com/forbesapi/person/rtb/0/-1/true.json';

    try {
        logDebug(`🌐 Fetching JSON from: ${url}`);
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Referer': 'https://www.forbes.com/real-time-billionaires/',
                'Accept': 'application/json, text/plain, */*'
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch Forbes API: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        // Correcting the path based on browser investigation
        const personsList = data.personList?.personsLists;

        if (!personsList || !Array.isArray(personsList)) {
            logDebug('❌ Structure mismatch in Forbes API response. Keys: ' + Object.keys(data).join(', '));
            throw new Error('Billionaires data not found in API response structure (personList.personsLists)');
        }

        logDebug(`✅ Parsed ${personsList.length} billionaires from JSON API`);

        return personsList.map((b: any) => {
            const rank = parseInt(b.rank) || 0;
            const name = b.personName || b.name || 'Unknown';

            // finalWorth is in millions
            const netWorthValue = (b.finalWorth || 0);
            const netWorth = `$${(netWorthValue / 1000).toFixed(1)}B`;

            // Change formatting
            const isNegative = b.wealthAmountChange < 0;
            const arrow = isNegative ? '▼' : '▲';
            const absoluteChange = Math.abs(b.wealthAmountChange || 0);
            const changePercent = Math.abs(b.wealthPercentageChange || 0).toFixed(2);

            let changeAmountStr = '';
            if (absoluteChange >= 1000) {
                changeAmountStr = `$${(absoluteChange / 1000).toFixed(1)} B`;
            } else {
                changeAmountStr = `$${absoluteChange.toFixed(1)} M`;
            }

            const changeStr = b.wealthAmountChange
                ? `${arrow} ${changeAmountStr} | ${isNegative ? '-' : '+'}${changePercent}%`
                : '$0';

            // Image formatting
            let image = b.squareImage || b.image || b.thumbnail || b.portraitImage || '';
            if (image && image.startsWith('//')) {
                image = 'https:' + image;
            } else if (image && !image.startsWith('http')) {
                image = 'https://specials-images.forbesimg.com/imageserve/' + image + '/original.jpg';
            }

            return {
                rank,
                name,
                netWorth,
                change: changeStr,
                age: b.age ? b.age.toString() : (b.birthDate ? calculateAge(b.birthDate) : 'N/A'),
                source: b.source || b.industries?.[0] || 'Business',
                country: b.countryOfCitizenship || 'Global',
                image
            };
        });

    } catch (error) {
        logDebug('❌ Error scraping Forbes: ' + (error as any).message);
        throw error;
    }
}

function calculateAge(birthDate: number): string {
    if (!birthDate) return 'N/A';
    const birth = new Date(birthDate);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
        age--;
    }
    return age.toString();
}
