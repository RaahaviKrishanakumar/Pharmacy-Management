const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
  });
}

const targetDir = path.join(__dirname, 'src', 'modules');

walk(targetDir, (filePath) => {
  if (filePath.endsWith('.js')) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // The broken regex created things like:
    // mongoose.models.Medicine || mongoose.model('', medicineSchema)
    // where Medicine is correct, but '' is empty.
    let modified = content.replace(/mongoose\.models\.(\w+)\s*\|\|\s*mongoose\.model\(['`"]['`"]\s*,\s*([^)]*)\)/g, "mongoose.models.$1 || mongoose.model('$1', $2)");
    
    if (modified !== content) {
      fs.writeFileSync(filePath, modified, 'utf8');
      console.log('Fixed:', path.basename(filePath));
    }
  }
});
