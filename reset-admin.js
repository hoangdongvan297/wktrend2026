const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env.production' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wktrend';

// Schema definition (simplified)
const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
});

const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);

async function resetAdmin() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected.');

        const username = process.env.ADMIN_USERNAME || 'admin';
        const password = 'Dongadgj1';

        console.log(`👤 Resetting password for user: ${username}`);

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await Admin.findOneAndUpdate(
            { username },
            { username, passwordHash },
            { upsert: true, new: true }
        );

        console.log('✨ Admin account created/updated successfully!');
        console.log(`🔑 Username: ${username}`);
        console.log(`🔑 Password: ${password} (from your .env file)`);
        console.log('\nTry logging in again at: https://wktrend.com/admin/login');

    } catch (error) {
        console.error('❌ Error resetting admin:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected.');
    }
}

resetAdmin();
