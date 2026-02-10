
import { COUNTRIES } from './lib/constants';
import { getYouTubeAPI } from './lib/youtube-api';

async function runVerification() {
    console.log('--- GLOBAL VELOCITY DATA VERIFICATION ---');
    console.log(`Checking ${COUNTRIES.length} countries...`);

    const api = getYouTubeAPI();
    const summary = [];

    for (const country of COUNTRIES) {
        process.stdout.write(`[${country.code}] ${country.name.padEnd(20)}: `);
        try {
            // We use 100 as in the real app
            const videos = await api.getTrendingVideos(country.code, 100);
            const count = videos ? videos.length : 0;

            if (count === 0) {
                console.log('❌ EMPTY');
            } else if (count < 50) {
                console.log(`⚠️ LOW (${count} videos)`);
            } else {
                console.log(`✅ OK (${count} videos)`);
            }
            summary.push({ code: country.code, name: country.name, count });
        } catch (error: any) {
            console.log(`❌ ERROR: ${error.message.substring(0, 50)}`);
            summary.push({ code: country.code, name: country.name, count: 0, error: error.message });
        }
    }

    console.log('\n--- FINAL REPORT ---');
    const empty = summary.filter(s => s.count === 0);
    const ok = summary.filter(s => s.count > 0);

    console.log(`Total: ${summary.length}`);
    console.log(`OK:    ${ok.length}`);
    console.log(`Empty: ${empty.length}`);

    if (empty.length > 0) {
        console.log('\nCountries with NO DATA:');
        empty.forEach(e => console.log(` - ${e.name} (${e.code})`));
    }
}

runVerification();
