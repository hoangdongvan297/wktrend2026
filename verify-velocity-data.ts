
import { COUNTRIES } from './lib/constants';
import { getYouTubeAPI } from './lib/youtube-api';

async function verifyAllCountries() {
    console.log('🚀 Starting EXTENDED Verification for Velocity/Trending Data for ALL Countries...');
    console.log(`Total Countries to check: ${COUNTRIES.length}`);

    const api = getYouTubeAPI();
    const results: { country: string, code: string, status: string, count: number, error?: string }[] = [];
    const failed: string[] = [];
    const empty: string[] = [];
    const lowData: string[] = []; // Check for low data < 10

    for (const country of COUNTRIES) {
        // process.stdout.write(`Checking ${country.name} (${country.code})... `);
        try {
            // Fetch 50 to see real availability
            const videos = await api.getTrendingVideos(country.code, 50);

            if (videos.length === 0) {
                console.log(`❌ ${country.name} (${country.code}): EMPTY`);
                results.push({ country: country.name, code: country.code, status: 'EMPTY', count: 0 });
                empty.push(`${country.name} (${country.code})`);
            } else if (videos.length < 10) {
                console.log(`⚠️ ${country.name} (${country.code}): LOW DATA (${videos.length})`);
                results.push({ country: country.name, code: country.code, status: 'LOW', count: videos.length });
                lowData.push(`${country.name} (${country.code}) - ${videos.length} videos`);
            } else {
                console.log(`✅ ${country.name} (${country.code}): OK (${videos.length} items)`);
                results.push({ country: country.name, code: country.code, status: 'OK', count: videos.length });
            }
        } catch (error: any) {
            console.log(`❌ ${country.name} (${country.code}): ERROR - ${error.message}`);
            results.push({ country: country.name, code: country.code, status: 'ERROR', count: 0, error: error.message });
            failed.push(`${country.name} (${country.code})`);
        }

        // Small delay to be nice to API/Quota logic if running locally
        await new Promise(r => setTimeout(r, 200));
    }

    console.log('\n--- EXTENDED VERIFICATION SUMMARY ---');
    console.log(`Total Checked: ${COUNTRIES.length}`);
    console.log(`✅ Success (>=10 videos): ${results.filter(r => r.status === 'OK').length}`);
    console.log(`⚠️ Low Data (<10 videos): ${lowData.length}`);
    console.log(`⚠️ Empty: ${empty.length}`);
    console.log(`❌ Failed: ${failed.length}`);

    if (empty.length > 0) {
        console.log('\n⚠️ Countries with NO Data:');
        empty.forEach(c => console.log(` - ${c}`));
    }

    if (lowData.length > 0) {
        console.log('\n⚠️ Countries with LOW Data:');
        lowData.forEach(c => console.log(` - ${c}`));
    }

    if (failed.length > 0) {
        console.log('\n❌ Countries with Errors:');
        failed.forEach(c => console.log(` - ${c}`));
    }
}

// Run
verifyAllCountries().catch(console.error);
