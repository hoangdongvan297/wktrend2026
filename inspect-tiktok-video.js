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
            if (json.itemList && json.itemList.length > 0) {
                const video = json.itemList[0].video;
                console.log('Video Object Keys:', Object.keys(video));
                console.log('Sample Video URLs:');
                console.log(' - playAddr:', video.playAddr);
                console.log(' - downloadAddr:', video.downloadAddr);
                console.log(' - cover:', video.cover);
            } else {
                console.log('No item list or empty.');
            }
        } catch (e) {
            console.log('Error parsing JSON:', e);
        }
    });
});

req.end();
