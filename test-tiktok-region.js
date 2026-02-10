const https = require('https');

const headers = {
    'x-rapidapi-key': '7c10169e90msh669f69aecd92662p1fddb3jsnf63e968ef787',
    'x-rapidapi-host': 'tiktok-api23.p.rapidapi.com'
};

function fetchRegion(region) {
    return new Promise((resolve) => {
        const options = {
            method: 'GET',
            hostname: 'tiktok-api23.p.rapidapi.com',
            port: null,
            path: `/api/post/trending?count=5&region=${region}`,
            headers: headers
        };

        const req = https.request(options, function (res) {
            const chunks = [];
            res.on('data', chunk => chunks.push(chunk));
            res.on('end', () => {
                try {
                    const body = Buffer.concat(chunks).toString();
                    const json = JSON.parse(body);
                    const videos = json.itemList ? json.itemList.map(v => v.id) : [];
                    console.log(`Region ${region}: Got ${videos.length} videos.`);
                    if (videos.length > 0) console.log(`Sample ID: ${videos[0]}`);
                    resolve(videos);
                } catch (e) {
                    console.log(`Region ${region}: Error parsing JSON.`);
                    resolve([]);
                }
            });
        });

        req.on('error', (e) => {
            console.log(`Region ${region}: Error ${e.message}`);
            resolve([]);
        });

        req.end();
    });
}

async function runTest() {
    console.log('Fetching VN...');
    const vn = await fetchRegion('VN');
    console.log('Fetching US...');
    const us = await fetchRegion('US');

    const intersection = vn.filter(id => us.includes(id));
    console.log(`Overlap count: ${intersection.length}`);

    if (vn.length > 0 && us.length > 0 && intersection.length < 3) {
        console.log('SUCCESS: Regions return distinct content.');
    } else {
        console.log('WARNING: content might be same or empty.');
    }
}

runTest();
