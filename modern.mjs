import {readFile,writeFile} from 'node:fs/promises';
import {Script} from 'node:vm';
const css=`
:root{--mem-radius:18px;--mem-shadow:0 10px 30px rgba(31,35,58,.08);--mem-accent:#c5b4f3;--mem-accent-ink:#241d38;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif}
body{margin:0 auto!important;background:linear-gradient(180deg,#fbfaff 0%,#f5f4fb 100%)!important;color:#202538!important;line-height:1.55}
body.mem-dark{background:linear-gradient(180deg,#101218 0%,#161823 100%)!important;color:#f4f3fa!important;--mem-shadow:0 12px 32px rgba(0,0,0,.35)}
main,.wrap,.container,.content{max-width:1080px;margin:0 auto;padding:24px 18px 120px!important}
section,article{box-sizing:border-box}
h1,h2,h3{line-height:1.15;letter-spacing:-.02em;margin:0 0 14px}
h1{font-size:clamp(30px,7vw,44px);font-weight:800}
h2{font-size:clamp(23px,5vw,31px);font-weight:750}
h3{font-size:20px;font-weight:700}
p,li,label,small{font-size:16px}
.small,.muted{font-size:14px!important;opacity:.72}
.card,.appearance,.notice,.empty,.player,article,fieldset,.hero{background:var(--mem-panel,#fff)!important;border:1px solid rgba(120,126,150,.16)!important;border-radius:var(--mem-radius)!important;box-shadow:var(--mem-shadow)!important;padding:20px!important;margin:0 0 18px!important;box-sizing:border-box}
body.mem-dark .card,body.mem-dark .appearance,body.mem-dark .notice,body.mem-dark .empty,body.mem-dark .player,body.mem-dark article,body.mem-dark fieldset,body.mem-dark .hero{background:#1d202e!important;border-color:rgba(255,255,255,.09)!important}
.hero{padding:30px 24px!important;background:linear-gradient(135deg,rgba(197,180,243,.20),rgba(172,217,241,.16))!important}
body.mem-dark .hero{background:linear-gradient(135deg,rgba(197,180,243,.14),rgba(172,217,241,.09))!important}
button,input,select,textarea{font:inherit!important;border-radius:13px!important;min-height:48px!important;box-sizing:border-box}
input,select,textarea{padding:12px 14px!important;border:1px solid rgba(120,126,150,.28)!important;background:#fff!important;color:#202538!important;width:100%}
body.mem-dark input,body.mem-dark select,body.mem-dark textarea{background:#151824!important;color:#f4f3fa!important;border-color:rgba(255,255,255,.14)!important}
button{padding:12px 18px!important;border:1px solid rgba(120,126,150,.20)!important;background:#fff!important;color:#202538!important;font-weight:650!important;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease,background .15s ease}
button:hover{transform:translateY(-1px);box-shadow:0 8px 20px rgba(31,35,58,.10)}
button:active{transform:translateY(0)}
button.primary,button[type=submit],button[aria-pressed=true]{background:var(--accent,var(--mem-accent))!important;color:var(--mem-accent-ink)!important;border-color:transparent!important;box-shadow:0 8px 20px rgba(118,83,156,.16)!important}
.mem-nav{position:fixed!important;left:0;right:0;bottom:0;z-index:80;display:flex!important;align-items:center;justify-content:space-between;gap:8px;margin:0!important;padding:10px max(12px,env(safe-area-inset-left)) max(10px,env(safe-area-inset-bottom))!important;background:rgba(255,255,255,.92)!important;border-top:1px solid rgba(120,126,150,.16)!important;border-radius:0!important;box-shadow:0 -10px 28px rgba(31,35,58,.10)!important;backdrop-filter:blur(16px)}
body.mem-dark .mem-nav{background:rgba(18,20,32,.93)!important;border-top-color:rgba(255,255,255,.09)!important}
.mem-nav a{flex:1 1 0;min-width:0;display:flex!important;align-items:center;justify-content:center;min-height:48px!important;margin:0!important;padding:8px 6px!important;border:0!important;border-radius:14px!important;background:transparent!important;color:#4d5468!important;font-size:12px!important;font-weight:700!important;text-align:center;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mem-nav a[aria-current=page]{background:var(--accent,var(--mem-accent))!important;color:var(--mem-accent-ink)!important}
.mem-nav button{flex:0 0 auto;min-height:48px!important;padding:8px 14px!important;border-radius:14px!important}
@media(min-width:760px){.mem-nav{position:sticky!important;top:0;bottom:auto;border-radius:0 0 22px 22px!important;padding:12px 18px!important}.mem-nav a{font-size:14px!important}}
.mem-version{margin:28px 0 110px!important;text-align:center;font-size:13px!important;opacity:.65}
#mem-floating-controls{position:fixed!important;right:16px!important;bottom:calc(16px + env(safe-area-inset-bottom))!important;z-index:180!important;display:flex!important;gap:10px!important;align-items:center!important}
#mem-floating-controls button{min-height:46px!important;padding:10px 16px!important;border-radius:999px!important;background:rgba(35,25,52,.96)!important;color:#fff!important;border:1px solid rgba(255,255,255,.22)!important;box-shadow:0 10px 30px rgba(24,15,40,.25)!important}
@media(max-width:600px){#mem-floating-controls{right:10px!important;bottom:calc(10px + env(safe-area-inset-bottom))!important;gap:7px!important}#mem-floating-controls button{min-height:42px!important;padding:8px 12px!important;font-size:13px!important}}
@media(min-width:760px){.mem-version{margin-bottom:28px!important}}
a{color:#5b3b89;text-decoration:none;font-weight:600}
body.mem-dark a{color:#d3bcff}
a:hover{text-decoration:underline}
/* Lecteur prioritaire sur la navigation fixe : le bouton Fermer reste accessible. */
.player{z-index:100!important;bottom:calc(74px + env(safe-area-inset-bottom))!important;max-height:65dvh!important;overflow-y:auto!important}
#player-open{z-index:101!important;bottom:calc(86px + env(safe-area-inset-bottom))!important}
dialog#appearance{position:fixed!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;width:min(92vw,520px)!important;max-height:85dvh!important;overflow-y:auto!important;margin:0!important;background:var(--mem-panel,#fff)!important;color:var(--mem-text,#202538)!important}
dialog#appearance::backdrop{background:rgba(18,20,32,.58)!important;backdrop-filter:blur(4px)}
dialog#appearance .actions{display:flex;flex-wrap:wrap;gap:10px}
audio{width:100%!important;border-radius:14px!important}
iframe{width:100%!important;aspect-ratio:16/9;border:0!important;border-radius:var(--mem-radius)!important;box-shadow:var(--mem-shadow)!important}
dialog#mem-appearance-dialog{border:0!important;border-radius:24px!important;padding:24px!important;box-shadow:0 24px 70px rgba(20,22,38,.28)!important}
#mem-appearance-dialog h2{font-size:26px!important}
#mem-appearance-dialog button{min-height:50px!important;border-radius:14px!important}
#mem-appearance-dialog fieldset{border:1px solid rgba(120,126,150,.18)!important;border-radius:18px!important;padding:16px!important}
.mem-swatch{display:flex!important;align-items:center;gap:10px;width:100%!important;min-height:52px!important;border-radius:15px!important}
.mem-dot{width:22px!important;height:22px!important;border:0!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.10)}
.mem-swatch[aria-pressed=true]{outline:3px solid rgba(118,83,156,.45)!important;outline-offset:2px}
@media(max-width:420px){main,.wrap,.container,.content{padding:18px 14px 118px!important}.card,.appearance,.notice,.empty,.player,article,fieldset,.hero{padding:17px!important;border-radius:16px!important}}
`;
const html=await readFile('dist/common-ui.css','utf8');
await writeFile('dist/common-ui.css',html+css);
const js=await readFile('dist/common-ui.js','utf8');new Script(js,{filename:'modern-theme.js'});
console.log('Relooking moderne appliqué à toutes les pages ; syntaxe JavaScript validée.');
