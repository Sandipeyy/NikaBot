// Guard the V2 layout and verify every static relative CommonJS import resolves.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['.git', 'node_modules']);
const allowedRootJavaScript = new Set(['index.js', 'boot.js']);
const files = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(fullPath);
  }
}

walk(root);

const unexpectedRootFiles = fs.readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.endsWith('.js'))
  .map(entry => entry.name)
  .filter(name => !allowedRootJavaScript.has(name));

const missingImports = [];
const requirePattern = /\brequire\s*\(\s*(['"])(\.[^'"]+)\1\s*\)/g;

for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const localRequire = createRequire(file);
  let match;

  while ((match = requirePattern.exec(source))) {
    const request = match[2];
    try {
      localRequire.resolve(request);
    } catch {
      missingImports.push({ file:path.relative(root,file), request });
    }
  }
}

if (unexpectedRootFiles.length || missingImports.length) {
  if (unexpectedRootFiles.length) {
    console.error('Unexpected root-level JavaScript files:');
    for (const file of unexpectedRootFiles) console.error('  - ' + file);
  }
  if (missingImports.length) {
    console.error('Unresolved local imports:');
    for (const item of missingImports) console.error('  - ' + item.file + ' -> ' + item.request);
  }
  process.exitCode = 1;
} else {
  console.log('Architecture check passed.');
  console.log('Root JavaScript entry points: index.js, boot.js');
  console.log('Checked ' + files.length + ' JavaScript files for unresolved local imports.');
}
