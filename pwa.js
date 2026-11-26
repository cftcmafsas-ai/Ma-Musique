(()=>{'use strict';
const standalone=window.matchMedia('(display-mode:standalone)').matches||window.navigator.standalone===true;
if('serviceWorker' in navigator){
 window.addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js',{scope:'/'}).catch(error=>console.warn('Service worker indisponible:',error)));
}
if(standalone)return;
let installPrompt=null;
const button=document.createElement('button');
button.type='button';button.className='pwa-install';button.setAttribute('aria-label',"Installer Mon Espace Musique");
button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v3h14v-3"/></svg><span>Installer l’application</span>';
const help=document.createElement('div');help.className='pwa-help';help.hidden=true;
help.innerHTML='<section class="pwa-help-card" role="dialog" aria-modal="true" aria-labelledby="pwa-help-title"><h2 id="pwa-help-title">Installer Mon Espace Musique</h2><p id="pwa-help-copy"></p><button type="button" id="pwa-help-close">J’ai compris</button></section>';
document.body.append(button,help);
const copy=help.querySelector('#pwa-help-copy');
function close(){help.hidden=true;button.focus()}
help.querySelector('#pwa-help-close').addEventListener('click',close);
help.addEventListener('click',event=>{if(event.target===help)close()});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event});
button.addEventListener('click',async()=>{
 if(installPrompt){
  installPrompt.prompt();
  try{await installPrompt.userChoice}catch{}
  installPrompt=null;
  return;
 }
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
 copy.textContent=ios
 ?'Sur votre iPhone ou iPad, ouvrez cette page dans Safari. Touchez le bouton Partager, puis « Sur l’écran d’accueil » ou « Ajouter à l’écran d’accueil ».'
 :'Dans le menu de votre navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Si cette option n’apparaît pas encore, ouvrez la page dans Chrome ou Safari et réessayez.';
 help.hidden=false;help.querySelector('#pwa-help-close').focus();
});
window.addEventListener('appinstalled',()=>{button.hidden=true;installPrompt=null});
})();