// Produce a self-contained review artifact from the same source components.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const read=name=>readFile(new URL(name,import.meta.url),'utf8');
let html=await read('index.html');
for(const name of ['tokens.css','components.css','specimen.css']) html=html.replace(`<link rel="stylesheet" href="./${name}">`,`<style>\n${await read(name)}\n</style>`);
const components=(await read('components.js')).replace(/^export /gm,'');
const specimen=(await read('specimen.js')).replace(/^import .*from '\.\/components\.js';\r?\n/,'').replace(/^export /gm,'');
html=html.replace('<script type="module" src="./specimen.js"></script>',`<script type="module">\n${components}\n${specimen}\n</script>`);
await writeFile(new URL('preview.html',import.meta.url),html);
process.stdout.write(`Standalone preview: ${fileURLToPath(new URL('preview.html',import.meta.url))}\n`);
