
import { COUNTRIES } from './lib/constants';
import { getYouTubeAPI } from './lib/youtube-api';

async function verifyMusicGlobal() {
    console.log('--- GLOBAL YOUTUBE MUSIC DATA VERIFICATION ---');
    console.log(`Checking ${COUNTRIES.length} countries...`);

    const api = getYouTubeAPI();
    const results = [];

    const date = new Date();
    date.setDate(date.getDate() - 30);
    const publishedAfter = date.toISOString();

    for (const country of COUNTRIES) {
        process.stdout.write(`[${country.code}] ${country.name.padEnd(20)}: `);
        try {
            // Use search exactly like the action
            const videos = await api.searchVideos('music', 10, country.code, '10', publishedAfter);
            const count = videos ? videos.length : 0;

            if (count === 0) {
                console.log('❌ EMPTY');
                results.push({ code: country.code, name: country.name, status: 'EMPTY' });
            } else if (count < 5) {
                console.log(`⚠️ LOW (${count} videos)`);
                results.push({ code: country.code, name: country.name, status: 'LOW', count });
            } else {
                console.log(`✅ OK (${count} videos)`);
                results.push({ code: country.code, name: country.name, status: 'OK', count });
            }
        } catch (error: any) {
            console.log(`❌ ERROR: ${error.message.substring(0, 50)}`);
            results.push({ code: country.code, name: country.name, status: 'ERROR', error: error.message });
        }
    }

    console.log('\n--- MUSIC VERIFICATION REPORT ---');
    console.log(`Total: ${COUNTRIES.length}`);
    console.log(`OK:    ${results.filter(r => r.status === 'OK' || r.status === 'LOW').length}`);
    console.log(`Empty: ${results.filter(r => r.status === 'EMPTY').length}`);

    const problematic = results.filter(r => r.status !== 'OK');
    if (problematic.length > 0) {
        console.log('\nCountries with Low/No Data:');
        problematic.forEach(p => console.log(` - ${p.name} (${p.code}): ${p.status} ${p.count ? `(${p.count})` : ''} ${p.error || ''}`));
    }
}

verifyMusicGlobal();
