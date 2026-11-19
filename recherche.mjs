import {readdir,readFile,writeFile} from 'node:fs/promises';
const names=(await readdir('dist')).filter(n=>n.endsWith('.html'));
for(const name of names){let html=await readFile('dist/'+name,'utf8');if(name!=='recherche.html'&&!html.includes('href="recherche.html"')){html=html.replace('<a href="bibliotheque.html"','<a href="recherche.html">Recherche</a><a href="bibliotheque.html"')}}
if(!names.includes('recherche.html'))throw Error('Page Recherche absente');
console.log('Page Recherche ajoutée à la navigation de '+names.length+' pages.');
