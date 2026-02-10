const https = require('https');

const options = {
    method: 'GET',
    hostname: 'tiktok-api23.p.rapidapi.com',
    port: null,
    path: '/api/post/trending?count=1',
    headers: {
        'x-rapidapi-key': '7c10169e90msh669f69aecd92662p1fddb3jsnf63e968ef787',
        'x-rapidapi-host': 'tiktok-api23.p.rapidapi.com'
    }
};

const req = https.request(options, function (res) {
    const chunks = [];
    res.on('data', chunk => chunks.push(chunk));
    res.on('end', () => {
        try {
            const body = Buffer.concat(chunks).toString();
            const json = JSON.parse(body);
            console.log('Root Keys:', Object.keys(json));

            const listKey = Object.keys(json).find(k => Array.isArray(json[k]));
            if (listKey) {
                console.log(`Found list in key: "${listKey}"`);
                if (json[listKey].length > 0) {
                    console.log('Item Keys:', Object.keys(json[listKey][0]));
                    // Also print a few vital fields to confirm paths
                    const item = json[listKey][0];
                    console.log('Sample Item Data:');
                    console.log(' - desc:', item.desc);
                    console.log(' - video.play_addr:', item.video ? item.video.play_addr : 'N/A');
                    console.log(' - author.nickname:', item.author ? item.author.nickname : 'N/A');
                }
            } else {
                console.log('No array found in root.');
            }
        } catch (e) {
            console.log('Error parsing JSON:', e);
        }
    });
});

req.end();
