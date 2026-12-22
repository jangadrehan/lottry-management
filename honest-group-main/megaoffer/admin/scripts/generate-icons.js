const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function generateIcon(size, outputPath) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Dark background
  ctx.fillStyle = '#1a202c';
  ctx.fillRect(0, 0, size, size);

  // "SN" text
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(size * 0.23)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SN', size / 2, size * 0.38);

  // "HighWay" text
  ctx.fillStyle = '#25a0e2';
  ctx.font = `bold ${Math.round(size * 0.14)}px Arial`;
  ctx.fillText('HighWay', size / 2, size * 0.62);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated ${outputPath} (${size}x${size})`);
}

const publicDir = path.join(__dirname, '..', 'public');
generateIcon(192, path.join(publicDir, 'icon-192.png'));
generateIcon(512, path.join(publicDir, 'icon-512.png'));
console.log('Done!');
