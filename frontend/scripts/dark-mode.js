import fs from 'fs';
import path from 'path';

const directories = ['src/pages', 'src/components'];

const replacements = [
  { match: /\bbg-white\b/g, replace: 'bg-bg-secondary' },
  { match: /\bbg-gray-50\b|\bbg-slate-50\b|\bbg-slate-100\b/g, replace: 'bg-bg-elevated' },
  { match: /\bbg-gray-100\b/g, replace: 'bg-bg-elevated/50' },
  { match: /\btext-gray-900\b|\btext-slate-900\b|\btext-gray-800\b|\btext-slate-800\b/g, replace: 'text-text-primary' },
  { match: /\btext-gray-600\b|\btext-slate-600\b|\btext-gray-500\b|\btext-slate-500\b/g, replace: 'text-text-secondary' },
  { match: /\btext-gray-400\b|\btext-slate-400\b/g, replace: 'text-text-muted' },
  { match: /\bborder-gray-200\b|\bborder-slate-200\b|\bborder-gray-100\b|\bborder-slate-100\b/g, replace: 'border-white/5' },
  { match: /\bbg-rose-600\b/g, replace: 'bg-accent-red' },
  { match: /\btext-rose-600\b/g, replace: 'text-accent-red' },
  { match: /\bring-rose-500\b|\bring-rose-600\b/g, replace: 'ring-accent-red' }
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
console.log('Refactor complete!');
