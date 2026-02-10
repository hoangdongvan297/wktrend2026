
import mongoose from 'mongoose';

// Hardcoded URI
const MONGODB_URI = 'mongodb://127.0.0.1:27017/trendzworld';

// Models
import Article from './models/Article';
import Menu from './models/Menu';
import Setting from './models/Setting';
import APIKey from './models/APIKey';

async function verifyData() {
    console.log('CWD:', process.cwd());
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        const articleCount = await Article.countDocuments();
        const menuCount = await Menu.countDocuments();
        const settingCount = await Setting.countDocuments();
        const apiKeyCount = await APIKey.countDocuments();

        console.log('--- Admin Data Verification ---');
        console.log(`Articles: ${articleCount}`);
        console.log(`Menus: ${menuCount}`);
        console.log(`Settings: ${settingCount}`);
        console.log(`API Keys: ${apiKeyCount}`);
        console.log('-------------------------------');

        if (articleCount === 0) console.warn('WARNING: No articles found.');
        if (menuCount === 0) console.warn('WARNING: No menus found.');
        if (settingCount === 0) console.warn('WARNING: No settings found.');
        if (apiKeyCount === 0) console.warn('WARNING: No API keys found.');

    } catch (error) {
        console.error('Error verifying data:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verifyData();
