const fetch = require('node-fetch');

async function testBillionaireData() {
    try {
        console.log('Fetching billionaire data...');
        const res = await fetch('https://cdn.statically.io/gh/komed3/rtb-api/main/api/latest');
        if (!res.ok) throw new Error('API failed with status ' + res.status);
        const data = await res.json();

        console.log('Total billionaires:', data.length);
        if (data.length > 0) {
            const top = data[0];
            console.log('Sample Data Structure (Rank 1):');
            console.log(JSON.stringify(top, null, 2));

            // Check for country fields
            console.log('\nGeographic fields found:');
            console.log('countryOfCitizenship:', top.countryOfCitizenship);
            console.log('residence:', top.residence);
            console.log('city:', top.city);
        }
    } catch (err) {
        console.error('Error:', err.message);
    }
}

testBillionaireData();
