import fs from 'fs';
import path from 'path';

const ALIAS_PREFIX = '@/';
const SRC_DIR = path.resolve('src');

function resolveImport(importPath, currentFileDir) {
  if (importPath.startsWith(ALIAS_PREFIX)) {
    return path.join(SRC_DIR, importPath.slice(ALIAS_PREFIX.length));
  }
  if (importPath.startsWith('.') || importPath.startsWith('/')) {
    return path.resolve(currentFileDir, importPath);
  }
  return null; // External npm package
}

const EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js', '.css'];

function findFile(resolvedPath) {
  if (fs.existsSync(resolvedPath)) {
    const stat = fs.statSync(resolvedPath);
    if (stat.isFile()) return resolvedPath;
  }
  for (const ext of EXTENSIONS) {
    const fileWithExt = resolvedPath + ext;
    if (fs.existsSync(fileWithExt) && fs.statSync(fileWithExt).isFile()) {
      return fileWithExt;
    }
  }
  // Try index files in directory
  for (const ext of EXTENSIONS) {
    const indexWithExt = path.join(resolvedPath, 'index' + ext);
    if (fs.existsSync(indexWithExt) && fs.statSync(indexWithExt).isFile()) {
      return indexWithExt;
    }
  }
  return null;
}

const visited = new Set();

function walk(filePath) {
  const normalized = path.normalize(filePath);
  if (visited.has(normalized)) return;
  visited.add(normalized);

  let content;
  try {
    content = fs.readFileSync(normalized, 'utf-8');
  } catch {
    return;
  }

  const currentFileDir = path.dirname(normalized);

  // Extract static imports and exports
  const staticImportRegex = /(?:import|export)(?:[\s\w{}*,\n]+from)?\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = staticImportRegex.exec(content)) !== null) {
    const importPath = match[1];
    const resolved = resolveImport(importPath, currentFileDir);
    if (resolved) {
      const found = findFile(resolved);
      if (found) {
        walk(found);
      }
    }
  }

  // Extract dynamic imports e.g. import(...)
  const dynamicImportRegex = /import\(['"]([^'"]+)['"]\)/g;
  while ((match = dynamicImportRegex.exec(content)) !== null) {
    const importPath = match[1];
    const resolved = resolveImport(importPath, currentFileDir);
    if (resolved) {
      const found = findFile(resolved);
      if (found) {
        walk(found);
      }
    }
  }
}

function getAllFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      getAllFiles(filePath, fileList);
    } else {
      fileList.push(path.normalize(filePath));
    }
  }
  return fileList;
}

const componentsDir = path.join(SRC_DIR, 'components');
const allComponents = getAllFiles(componentsDir).filter(file => {
  const ext = path.extname(file);
  return ext === '.tsx' || ext === '.ts' || ext === '.css';
});

const entrypoints = getAllFiles(path.join(SRC_DIR, 'app')).filter(file => {
  const name = path.basename(file);
  return name === 'layout.tsx' || name === 'page.tsx';
});

for (const entry of entrypoints) {
  const found = findFile(entry);
  if (found) {
    walk(found);
  } else {
    console.error(`[check-integration] Entrypoint not found: ${entry}`);
    process.exit(1);
  }
}

const orphans = [];
for (const comp of allComponents) {
  if (!visited.has(comp)) {
    orphans.push(comp);
  }
}

if (orphans.length > 0) {
  console.error('\x1b[31m[ZEN10] INTEGRATION AUDIT FAILED: Orphaned files detected in src/components:\x1b[0m');
  for (const orphan of orphans) {
    console.error(`  - ${path.relative(process.cwd(), orphan)}`);
  }
  process.exit(1);
} else {
  console.log('\x1b[32m[ZEN10] INTEGRATION AUDIT PASSED: Zero orphaned components ✓\x1b[0m');
  process.exit(0);
}
