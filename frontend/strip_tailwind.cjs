const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(dirPath);
  });
}

walk(path.join(__dirname, 'src', 'modules'), (filePath) => {
  if (filePath.endsWith('.css')) {
    let original = fs.readFileSync(filePath, 'utf8');
    let modified = original
      .replace(/@import\s+['"]tailwindcss['"];/g, '')
      .replace(/@tailwind\s+base;/g, '')
      .replace(/@tailwind\s+components;/g, '')
      .replace(/@tailwind\s+utilities;/g, '');
    
    if (original !== modified) {
      fs.writeFileSync(filePath, modified, 'utf8');
      console.log('Stripped tailwind from:', filePath);
    }
  }
});
