(()=>{'use strict';
const sb=window.supabase.createClient(window.MEM_SUPABASE_URL,window.MEM_SUPABASE_KEY,{auth:{storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
window.MEM_SB=sb;
const overlay=document.createElement('div');overlay.id='mem-auth-overlay';
overlay.innerHTML='<div class="mem-auth-card" role="dialog" aria-modal="true"><h2>Ma Musique</h2><p id="mem-auth-note">Vérification de la connexion centrale Mon Univers…</p><p><a href="https://mon-univers.rodolphetorrestirado.com/" style="font-weight:700">Ouvrir Mon Univers</a></p><p id="mem-auth-error" role="alert"></p></div>';
document.body.append(overlay);
const note=overlay.querySelector('#mem-auth-note'),error=overlay.querySelector('#mem-auth-error');
const style=document.createElement('style');style.textContent='#mem-auth-overlay{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:18px;background:rgba(15,17,28,.78);backdrop-filter:blur(8px)}.mem-auth-card{width:min(420px,100%);background:#101a35;color:#eef5ff;border:1px solid #6b8ee6;border-radius:22px;padding:24px;box-shadow:0 24px 70px #0008}.mem-auth-card a{color:#b9d9ff}#mem-auth-error{color:#ffb4b4}';document.head.append(style);
async function check(){
 try{
  const params=new URLSearchParams(location.hash.slice(1));
  const centralAccess=params.get('mu_sso_access'),centralRefresh=params.get('mu_sso_refresh');
  const tokenHash=params.get('token_hash'),type=params.get('type');
  const {data:existingSession,error:existingSessionError}=await sb.auth.getSession();
  if(existingSessionError)throw existingSessionError;
  let hasValidSession=false;
  if(existingSession.session?.user){
   const {data:existingUser,error:existingUserError}=await sb.auth.getUser();
   hasValidSession=!existingUserError&&!!existingUser.user;
  }
  if(!hasValidSession&&centralAccess&&centralRefresh){
   const {error:handoffError}=await sb.auth.setSession({access_token:centralAccess,refresh_token:centralRefresh});
   if(handoffError)throw handoffError;
   history.replaceState(null,'',location.pathname+location.search);
  }else if(!hasValidSession&&tokenHash&&type==='magiclink'){
   const {error:handoffError}=await sb.auth.verifyOtp({token_hash:tokenHash,type:'magiclink'});
   if(handoffError)throw handoffError;
   history.replaceState(null,'',location.pathname+location.search);
  }else if(hasValidSession&&(centralAccess||tokenHash)){
   // Keep the valid session and avoid consuming a refresh token twice.
   history.replaceState(null,'',location.pathname+location.search);
  }
  const {data:sessionData,error:sessionError}=await sb.auth.getSession();
  if(sessionError)throw sessionError;
  if(!sessionData.session?.user)throw new Error('La session Mon Univers est absente ou expirée. Ouvrez Ma Musique depuis Mon Univers.');
  const {data,error:e}=await sb.auth.getUser();
  if(e)throw e;
  if(!data.user)throw new Error('La session Mon Univers ne contient aucun compte utilisateur.');
  const {data:access,error:a}=await sb.from('app_access').select('access_level,managed_apps!inner(slug)').eq('user_id',data.user.id).eq('managed_apps.slug','ma-musique').maybeSingle();
  if(a)throw a;if(!access)throw new Error('Votre compte ne dispose pas de l’accès Ma Musique dans Mon Univers.');
  const pref=await sb.from('app_preferences').select('preference_key,value').eq('owner_id',data.user.id).eq('app_slug','ma-musique');
  if(pref.error)throw pref.error;
  window.MEM_CENTRAL_PREFS=Object.create(null);
  (pref.data||[]).forEach(row=>{window.MEM_CENTRAL_PREFS[row.preference_key]=row.value;});
  window.MEM_SAVE_PREFERENCE=async function(key,value){
   const saved=await sb.from('app_preferences').upsert({owner_id:data.user.id,app_slug:'ma-musique',preference_key:key,value},{onConflict:'owner_id,app_slug,preference_key'});
   if(saved.error)throw saved.error;
   window.MEM_CENTRAL_PREFS[key]=value;
   return true;
  };
  const legacyPrefs=[
   ['mem-language','language','text'],
   ['mem-radar-liked','radar_liked','json'],
   ['mem-radar-dismissed','radar_dismissed','json'],
   ['mem-maquette-theme-v3','appearance','json'],
   ['mon-espace-musique-celestial-v1','celestial','json']
  ];
  for(const [oldKey,newKey,kind] of legacyPrefs){
   if(Object.prototype.hasOwnProperty.call(window.MEM_CENTRAL_PREFS,newKey))continue;
   const raw=localStorage.getItem(oldKey);if(raw===null)continue;
   let value=raw;
   if(kind==='json'){try{value=JSON.parse(raw);}catch{continue;}}
   await window.MEM_SAVE_PREFERENCE(newKey,value);
   localStorage.removeItem(oldKey);
  }
  overlay.remove();
  window.dispatchEvent(new CustomEvent('mon-univers-ready',{detail:{user:data.user,access:access.access_level}}));
 }catch(e){note.textContent='La connexion à Mon Univers est nécessaire pour utiliser Ma Musique.';error.textContent=e.message||'Connexion impossible.';}
}
check();sb.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){location.replace('https://mon-univers.rodolphetorrestirado.com/');}});
})();