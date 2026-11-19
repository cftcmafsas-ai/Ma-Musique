import {readdir,readFile,writeFile} from 'node:fs/promises';
import {Script} from 'node:vm';
const css=`
:root{--mem-radius:22px;--mem-shadow:0 14px 36px rgba(28,32,52,.08);--mem-accent:#c5b4f3;--mem-accent-ink:#241d38;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif}
body{margin:0!important;background:linear-gradient(180deg,#fdfcff,#f6f5fb)!important;color:#1f2437!important;line-height:1.55;-webkit-font-smoothing:antialiased}
body.mem-dark{background:linear-gradient(180deg,#0e1016,#151824)!important;color:#f5f4fb!important;--mem-shadow:0 16px 40px rgba(0,0,0,.42)}
main,.wrap,.container,.content,section,article{max-width:1120px;margin:0 auto;padding:28px 18px 150px!important}
h1,h2,h3{letter-spacing:-.025em;line-height:1.12;margin:0 0 16px}
h1{font-size:clamp(31px,7vw,46px);font-weight:850}
h2{font-size:clamp(23px,5vw,32px);font-weight:780}
h3{font-size:20px;font-weight:720}
p,li,label{font-size:16px}.small,.muted{font-size:14px!important;opacity:.7}
.card,.appearance,.notice,.empty,.player,article,fieldset,.hero{background:rgba(255,255,255,.92)!important;border:1px solid rgba(120,126,150,.13)!important;border-radius:var(--mem-radius)!important;box-shadow:var(--mem-shadow)!important;padding:22px!important;margin:0 0 20px!important;box-sizing:border-box;backdrop-filter:blur(14px)}
body.mem-dark .card,body.mem-dark .appearance,body.mem-dark .notice,body.mem-dark .empty,body.mem-dark .player,body.mem-dark article,body.mem-dark fieldset,body.mem-dark .hero{background:rgba(29,32,46,.92)!important;border-color:rgba(255,255,255,.08)!important}
.hero{padding:32px 26px!important;background:linear-gradient(135deg,rgba(197,180,243,.22),rgba(172,217,241,.15))!important}
body.mem-dark .hero{background:linear-gradient(135deg,rgba(197,180,243,.13),rgba(172,217,241,.08))!important}
button,input,select,textarea{font:inherit!important;border-radius:15px!important;min-height:50px!important;box-sizing:border-box}
input,select,textarea{padding:13px 15px!important;border:1px solid rgba(120,126,150,.24)!important;background:#fff!important;color:#1f2437!important;width:100%}
body.mem-dark input,body.mem-dark select,body.mem-dark textarea{background:#181b28!important;color:#f5f4fb!important;border-color:rgba(255,255,255,.12)!important}
button{padding:13px 19px!important;border:1px solid rgba(120,126,150,.16)!important;background:#fff!important;color:#1f2437!important;font-weight:700!important;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
button:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(28,32,52,.12)}
button:active{transform:translateY(0)}
button.primary,button[type=submit],button[aria-pressed=true]{background:var(--accent,var(--mem-accent))!important;color:var(--mem-accent-ink)!important;border-color:transparent!important;box-shadow:0 10px 26px rgba(118,83,156,.18)!important}
.mem-nav{position:fixed!important;left:0;right:0;bottom:0;z-index:90;display:flex!important;align-items:center;justify-content:space-between;gap:6px;margin:0!important;padding:9px max(10px,env(safe-area-inset-left)) max(8px,env(safe-area-inset-bottom))!important;background:rgba(255,255,255,.88)!important;border-top:1px solid rgba(120,126,150,.12)!important;box-shadow:0 -14px 34px rgba(28,32,52,.10)!important;backdrop-filter:blur(20px)}
body.mem-dark .mem-nav{background:rgba(16,18,28,.9)!important;border-top-color:rgba(255,255,255,.07)!important}
.mem-nav a{flex:1 1 0;min-width:0;display:flex!important;align-items:center;justify-content:center;min-height:50px!important;margin:0!important;padding:8px 5px!important;border:0!important;border-radius:16px!important;background:transparent!important;color:#545b70!important;font-size:11.5px!important;font-weight:750!important;text-align:center;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mem-nav a[aria-current=page]{background:var(--accent,var(--mem-accent))!important;color:var(--mem-accent-ink)!important;box-shadow:0 6px 18px rgba(118,83,156,.18)!important}
.mem-nav button{flex:0 0 auto;min-height:50px!important;padding:9px 14px!important;border-radius:16px!important}
@media(min-width:760px){.mem-nav{position:sticky!important;top:0;bottom:auto;border-radius:0 0 26px 26px!important;padding:12px 20px!important}.mem-nav a{font-size:14px!important}}
.mem-version{margin:30px 0 130px!important;text-align:center;font-size:13px!important;opacity:.6}
@media(min-width:760px){.mem-version{margin-bottom:30px!important}}
a{color:#5b3b89;text-decoration:none;font-weight:650}body.mem-dark a{color:#d5beff}a:hover{text-decoration:underline}
audio{width:100%!important;border-radius:16px!important}
iframe{width:100%!important;aspect-ratio:16/9;border:0!important;border-radius:var(--mem-radius)!important;box-shadow:var(--mem-shadow)!important}
.mem-player-panel{position:fixed!important;left:10px;right:10px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:100;display:flex!important;flex-direction:column;gap:10px;padding:14px!important;border-radius:22px!important;background:rgba(255,255,255,.95)!important;border:1px solid rgba(120,126,150,.14)!important;box-shadow:0 18px 44px rgba(28,32,52,.18)!important;backdrop-filter:blur(18px)}
body.mem-dark .mem-player-panel{background:rgba(24,27,40,.95)!important;border-color:rgba(255,255,255,.08)!important}
.mem-player-panel[hidden]{display:none!important}
.mem-player-toggle{position:fixed!important;right:12px;bottom:calc(132px + env(safe-area-inset-bottom));z-index:101;min-height:48px!important;padding:11px 16px!important;border-radius:999px!important;border:0!important;background:var(--accent,var(--mem-accent))!important;color:var(--mem-accent-ink)!important;font-weight:750!important;box-shadow:0 10px 26px rgba(118,83,156,.22)!important}
.mem-player-panel+button{position:static!important;margin:0!important}
@media(min-width:760px){.mem-player-panel{left:auto;right:24px;bottom:86px;width:min(430px,42vw)}.mem-player-toggle{right:24px;bottom:146px}}
dialog#mem-appearance-dialog,dialog#mem-color-dialog{border:0!important;border-radius:26px!important;padding:24px!important;box-shadow:0 28px 80px rgba(18,20,34,.30)!important}
#mem-appearance-dialog h2,#mem-color-dialog h2{font-size:27px!important}
#mem-appearance-dialog button,#mem-color-dialog button{min-height:50px!important;border-radius:15px!important}
#mem-appearance-dialog fieldset,#mem-color-dialog fieldset{border:1px solid rgba(120,126,150,.16)!important;border-radius:20px!important;padding:16px!important}
.mem-swatch{display:flex!important;align-items:center;gap:12px;width:100%!important;min-height:54px!important;border-radius:16px!important}
.mem-dot{width:24px!important;height:24px!important;border:0!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.mem-swatch[aria-pressed=true]{outline:3px solid rgba(118,83,156,.45)!important;outline-offset:2px}
@media(max-width:420px){main,.wrap,.container,.content,section,article{padding:20px 14px 145px!important}.card,.appearance,.notice,.empty,.player,article,fieldset,.hero{padding:18px!important;border-radius:18px!important}}
`;
const names=(await readdir('dist')).filter(n=>n.endsWith('.html'));
for(const name of names){let html=await readFile('dist/'+name,'utf8');if(html.includes('relooking-v2.css'))continue;html=html.replace('</head>','<link rel="stylesheet" href="relooking-v2.css"></head>');await writeFile('dist/'+name,html)}
await writeFile('dist/relooking-v2.css',css);
const js=await readFile('dist/mem-player.js','utf8');new Script(js,{filename:'relooking-v2.js'});
console.log('Relooking moderne v2 appliqué à '+names.length+' pages ; lecteur réductible conservé.');
