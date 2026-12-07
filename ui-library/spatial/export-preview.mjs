// Deterministic offline preview. Does not need a server or external dependencies.
import {readFile,writeFile} from 'node:fs/promises';
const read=name=>readFile(new URL(name,import.meta.url),'utf8');
let html=await read('index.html');
const styles=await Promise.all(['tokens.css','components.css','specimen.css'].map(read));
html=html.replace(/<link rel="stylesheet"[^>]+>/g,'');
html=html.replace('</head>',`<style>\n${styles.join('\n')}\n</style></head>`);
const modules=await Promise.all(['components.js','markup.js','autoplay.js','specimen.js'].map(read));
const script=modules.map(source=>source.replace(/^import .*?;\r?\n/gm,'').replace(/^export \{[^}]+\};?\r?\n/gm,'').replace(/\bexport (?=(?:const|function|class)\b)/g,'')).join('\n');
html=html.replace('<script type="module" src="specimen.js"></script>',`<script type="module">\n${script}\n</script>`);
await writeFile(new URL('preview.html',import.meta.url),html);
process.stdout.write('Created preview.html (standalone / offline)\n');
