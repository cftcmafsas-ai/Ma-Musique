import {readdir,readFile,writeFile} from 'node:fs/promises';
import {Script} from 'node:vm';
const names=(await readdir('.')).filter(n=>n.endsWith('.html'));
for(const name of names){let html=await readFile(name,'utf8');if(!html.includes('supabase-config.js')){html=html.replace('</head>','<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script><script src="supabase-config.js"></script><script defer src="mem-backend.js"></script></head>')}if(!html.includes('<title>'))throw Error('Titre absent : '+name);await writeFile('dist/'+name,html)}
const js=await readFile('mem-backend.js','utf8');new Script(js,{filename:'mem-backend.js'});
const cfg=await readFile('supabase-config.js','utf8');new Script(cfg,{filename:'supabase-config.js'});
console.log('Supabase, comptes, code d’accès et bibliothèque injectés sur '+names.length+' pages.');
