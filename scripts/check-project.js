'use strict';

// Dependency-free checks. Never execute application modules.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');

const root = path.resolve(__dirname, '..');
const directories = [
  'config', 'controllers', 'cron', 'middlewares', 'routes', 'services',
  'utils', 'scripts', 'tests', 'tenants_views', 'developer_panel',
];
const files = fs.readdirSync(root)
  .filter(name => name.endsWith('.js'))
  .map(name => path.join(root, name));

function collect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(filename);
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(filename);
  }
}
directories.forEach(directory => collect(path.join(root, directory)));

const errors = [];
for (const filename of files) {
  const relative = path.relative(root, filename);
  const source = fs.readFileSync(filename, 'utf8');
  try {
    new vm.Script(source, { filename: relative });
  } catch (error) {
    errors.push(`${relative}: ${error.message}`);
  }

  // Check literal CommonJS imports in server modules without running them.
  // Tests can contain fixture imports or references to old modules in comments.
  if (/^(tests|tenants_views|developer_panel|scripts)[/\\]/.test(relative)) continue;
  const resolve = createRequire(filename).resolve;
  for (const [, specifier] of source.matchAll(/\brequire\(\s*['"](\.[^'"]+)['"]\s*\)/g)) {
    try {
      resolve(specifier);
    } catch {
      errors.push(`${relative}: import local inexistente: ${specifier}`);
    }
  }
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const [name, command] of Object.entries(pkg.scripts)) {
  for (const [, filename] of command.matchAll(/\b(?:node|bash)\s+(scripts\/[^\s;&|]+)/g)) {
    if (!fs.existsSync(path.join(root, filename))) {
      errors.push(`package.json (${name}): script inexistente: ${filename}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${files.length} archivos JS: sintaxis válida; imports locales y scripts comprobados.`);
}
