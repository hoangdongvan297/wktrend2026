const fs = require('fs');
const path = require('path');

// Create a simple placeholder image using data URI
const createPlaceholder = (width, height, text, filename) => {
    // Create SVG
    const svg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:rgb(99,102,241);stop-opacity:1" />
      <stop offset="100%" style="stop-color:rgb(168,85,247);stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#grad1)"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle" opacity="0.9">
    ${text}
  </text>
  <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="24" fill="white" text-anchor="middle" dominant-baseline="middle" opacity="0.7">
    ${width} × ${height}
  </text>
</svg>`.trim();

    const outputPath = path.join(__dirname, 'public', filename);
    fs.writeFileSync(outputPath, svg);
    console.log(`✅ Created ${filename}`);
};

// Create video placeholder (16:9 aspect ratio)
createPlaceholder(1280, 720, '🎬 Video Placeholder', 'video-placeholder.svg');

// Create general placeholder (social media size)
createPlaceholder(1200, 630, '📰 Article Placeholder', 'placeholder.svg');

console.log('\\n✨ Placeholder images created successfully!');
console.log('Note: SVG files work perfectly with Next.js Image component.');
