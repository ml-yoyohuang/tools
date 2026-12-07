// Review-only fixtures: preserve original source, normalize content/layout for A/B.
import {readFile,writeFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const fixture=await read('frame.js');
const common=await read('fixture.css');
const versions={};
for(const version of ['before','after']) {
  const dir=version==='before'?'before/':'../';
  let html=await read(dir+'index.html');
  for(const name of ['tokens.css','components.css','specimen.css']) html=html.replace(`<link rel="stylesheet" href="./${name}">`,`<style>${await read(dir+name)}</style>`);
  const component=(await read(dir+'components.js')).replace(/^export /gm,'');
  const specimen=(await read(dir+'specimen.js')).replace(/^import .*from '\.\/components\.js';\r?\n/,'').replace(/^export /gm,'');
  const script=`${component}\n${specimen}\nconst qaVersion=${JSON.stringify(version)};\n${fixture}`;
  html=html.replace('<script type="module" src="./specimen.js"></script>',`<style>${common}</style><script type="module">${script}</script>`);
  versions[version]=html;
}
const shell=await read('shell.html');
await writeFile(new URL('index.html',import.meta.url),shell.replace('/* VERSION_DATA */',`const versionData=${JSON.stringify(versions).replace(/<\/script/gi,'<\\/script')};`));
console.log('Built self-contained before/after review.');
