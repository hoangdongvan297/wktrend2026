const https = require('https');

https.get('https://cdn.statically.io/gh/komed3/rtb-api/main/api/latest', (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        try {
            const billionaires = JSON.parse(data);
            console.log('Total billionaires:', billionaires.length);
            if (billionaires.length > 0) {
                console.log('Sample Data Structure (Rank 1):');
                const top = billionaires[0];
                console.log(JSON.stringify({
                    uri: top.uri,
                    name: top.name,
                    rank: top.rank,
                    netWorth: top.netWorth,
                    countryOfCitizenship: top.countryOfCitizenship,
                    residence: top.residence,
                    city: top.city,
                    source: top.source,
                    industries: top.industries,
                    imageUri: top.imageUri
                }, null, 2));
            }
        } catch (err) {
            console.error('Parse Error:', err.message);
        }
    });
}).on('error', (err) => {
    console.error('HTTPS Error:', err.message);
});
