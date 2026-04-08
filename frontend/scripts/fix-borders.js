import fs from 'fs';
import path from 'path';

const directories = ['src/pages', 'src/components'];

const replacements = [
  { match: /border-white\/5\/?\d*/g, replace: 'border-border-base' },
  { match: /border-white\/10\/?\d*/g, replace: 'border-border-base' },
  { match: /border-white\/20\/?\d*/g, replace: 'border-border-base' }
];

function processDirectory(dirPath) {
  const dirPathResolve = path.resolve(dirPath);
  if (!fs.existsSync(dirPathResolve)) return;
  const files = fs.readdirSync(dirPathResolve);
  for (const file of files) {
    const fullPath = path.join(dirPathResolve, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let newContent = content;
      replacements.forEach(entry => {
        newContent = newContent.replace(entry.match, entry.replace);
      });
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

directories.forEach(dir => processDirectory(dir));
console.log('Fix borders complete!');
