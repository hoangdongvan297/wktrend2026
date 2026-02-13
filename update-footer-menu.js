
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined in .env.local');
    process.exit(1);
}

const menuSchema = new mongoose.Schema({
    name: String,
    location: String,
    items: [{ label: String, href: String, target: String }],
    isActive: Boolean,
});

const Menu = mongoose.models.Menu || mongoose.model('Menu', menuSchema);

async function updateFooter() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const newItems = [
            { label: 'Privacy Policy', href: '/privacy-policy', target: '_self' },
            { label: 'Terms of Service', href: '/terms-of-service', target: '_self' },
            { label: 'Disclaimer', href: '/disclaimer', target: '_self' }, // Added Disclaimer
            { label: 'Contact', href: '/contact', target: '_self' },
        ];

        const result = await Menu.findOneAndUpdate(
            { location: 'footer' },
            {
                $set: {
                    items: newItems,
                    name: 'Footer Quick Links'
                }
            },
            { new: true, upsert: true } // Create if not exists
        );

        console.log('✅ Footer Menu Updated:', JSON.stringify(result, null, 2));

        await mongoose.disconnect();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

updateFooter();
