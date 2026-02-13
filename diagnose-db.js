const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Starting MongoDB Diagnostic...\n');

// 1. Check if port 27017 is listening
console.log('Step 1: Checking for active listener on port 27017...');
try {
    const netstat = execSync('netstat -ano | findstr :27017').toString();
    console.log('✅ Found listener on 27017:\n' + netstat);
} catch (e) {
    console.log('❌ No active listener found on port 27017. MongoDB is likely NOT running.');
}

// 2. Check for mongod process
console.log('\nStep 2: Checking for mongod.exe process...');
try {
    const tasklist = execSync('tasklist /FI "IMAGENAME eq mongod.exe"').toString();
    if (tasklist.includes('mongod.exe')) {
        console.log('✅ mongod.exe is running.');
    } else {
        console.log('❌ mongod.exe is NOT running.');
    }
} catch (e) {
    console.log('❌ Error checking tasks.');
}

// 3. Search for mongod.exe in common locations
console.log('\nStep 3: Searching for mongod.exe in common installation paths...');
const commonPaths = [
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\6.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\5.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\4.4\\bin\\mongod.exe',
];

let foundPath = null;
commonPaths.forEach(p => {
    if (fs.existsSync(p)) {
        console.log(`✨ Found: ${p}`);
        foundPath = p;
    }
});

if (!foundPath) {
    console.log('❌ mongod.exe not found in common C:\\Program Files locations.');
}

// 4. Check for Docker
console.log('\nStep 4: Checking for Docker...');
try {
    const dockerVersion = execSync('docker --version').toString();
    console.log(`✅ Docker found: ${dockerVersion.trim()}`);
    console.log('You might be able to start MongoDB via: docker-compose up -d mongodb');
} catch (e) {
    console.log('❌ Docker command not found in PATH.');
}

// 5. Final Recommendation
console.log('\n--- RECOMMENDATIONS ---');
if (foundPath) {
    console.log(`👉 To start MongoDB manually, run:\n   "${foundPath}" --dbpath "C:\\data\\db"`);
    console.log('(Note: You may need to create C:\\data\\db first or specify a different path)');
} else {
    console.log('👉 If you don\'t have MongoDB installed, consider:');
    console.log('   1. Installing MongoDB Community Server for Windows.');
    console.log('   2. Using MongoDB Atlas (Cloud) and updating MONGODB_URI in .env.local');
}
console.log('------------------------');
