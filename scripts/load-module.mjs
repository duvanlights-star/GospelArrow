import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Compile TypeScript in memory, mapping any local imports to compiled modules.
export async function moduleUrl(path, imports = {}) {
  let source = await readFile(new URL(path, import.meta.url), 'utf8');
  for (const [specifier, url] of Object.entries(imports)) source = source.replaceAll(specifier, url);
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`;
}
export async function loadModule(path, imports) {
  return import(await moduleUrl(path, imports));
}
