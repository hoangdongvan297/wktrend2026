
import dbConnect from './lib/db/mongodb';
import APIKey from './models/APIKey';

async function checkKeys() {
    await dbConnect();
    console.log('--- DB API KEYS INSPECTION ---');

    const keys = await APIKey.find({});
    console.log(`Total Keys: ${keys.length}`);

    keys.forEach(k => {
        console.log(` - ID: ${k._id}, Name: ${k.name}, Provider: ${k.provider}, isActive: ${k.isActive}, Key(masked): ${k.key.substring(0, 10)}...`);
    });
}

checkKeys().then(() => process.exit(0)).catch(console.error);
