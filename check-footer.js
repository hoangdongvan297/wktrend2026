
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined in .env.local');
    process.exit(1);
}

const menuSchema = new mongoose.Schema({
    location: String,
    items: [{ label: String, href: String, icon: String, color: String }],
    isActive: Boolean,
});

const Menu = mongoose.models.Menu || mongoose.model('Menu', menuSchema);

async function checkFooter() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const footerMenu = await Menu.findOne({ location: 'footer' });
        if (footerMenu) {
            console.log('📄 Found Footer Menu:', JSON.stringify(footerMenu, null, 2));
        } else {
            console.log('❌ No footer menu found.');
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkFooter();
