
import { COUNTRIES } from './lib/constants';
import { SUPPORTED_REGIONS } from './config/regions';
import { getYouTubeAPI } from './lib/youtube-api';

async function verifyAllUniqueCountries() {
    const api = getYouTubeAPI();

    const allCodes = new Set([
        ...COUNTRIES.map(c => c.code),
        ...SUPPORTED_REGIONS.map(r => r.code)
    ]);

    console.log(`Checking ${allCodes.size} unique country codes...`);

    const results = [];

    for (const code of Array.from(allCodes).sort()) {
        process.stdout.write(`[${code}] Checking... `);
        try {
            const videos = await api.getTrendingVideos(code, 10);
            const count = videos ? videos.length : 0;

            if (count === 0) {
                console.log('❌ EMPTY');
                results.push({ code, status: 'EMPTY' });
            } else {
                console.log(`✅ OK (${count} items)`);
                results.push({ code, status: 'OK', count });
            }
        } catch (error: any) {
            console.log(`❌ ERROR: ${error.message.substring(0, 50)}`);
            results.push({ code, status: 'ERROR', error: error.message });
        }
    }

    console.log('\n--- VERIFICATION REPORT ---');
    console.log(`Total Codes: ${allCodes.size}`);
    console.log(`Working:    ${results.filter(r => r.status === 'OK').length}`);
    console.log(`Empty/Error: ${results.filter(r => r.status !== 'OK').length}`);

    const failed = results.filter(r => r.status !== 'OK');
    if (failed.length > 0) {
        console.log('\nProblematic Countries:');
        failed.forEach(f => console.log(` - ${f.code}: ${f.status} ${f.error || ''}`));
    }

    // Check inconsistencies
    const inConstantsOnly = COUNTRIES.filter(c => !SUPPORTED_REGIONS.find(r => r.code === c.code)).map(c => c.code);
    const inRegionsOnly = SUPPORTED_REGIONS.filter(r => !COUNTRIES.find(c => c.code === r.code)).map(r => r.code);

    console.log('\n--- REGISTRY INCONSISTENCIES ---');
    console.log(`Only in lib/constants.ts: ${inConstantsOnly.join(', ')}`);
    console.log(`Only in config/regions.ts: ${inRegionsOnly.join(', ')}`);
}

verifyAllUniqueCountries();
