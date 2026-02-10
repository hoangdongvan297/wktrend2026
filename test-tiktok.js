
const RAPID_API_KEY = '7c10169e90msh669f69aecd92662p1fddb3jsnf63e968ef787';
const RAPID_API_HOST = 'tiktok-api23.p.rapidapi.com';

async function testTikTok() {
    const url = `https://${RAPID_API_HOST}/api/post/trending?count=5&region=VN`;
    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': RAPID_API_HOST
            }
        });
        console.log('Status:', response.status);
        const data = await response.json();
        console.log('Data Keys:', Object.keys(data));
        if (data.itemList) {
            console.log('Success! Found', data.itemList.length, 'items');
        } else {
            console.log('No itemList found. Data:', JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

testTikTok();
