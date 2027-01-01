/* GastaBonito fuera de Claude: guarda los datos en este teléfono, comparte archivos y lee Gmail.
   Ofrece a la app las mismas funciones que tiene dentro de Claude (window.claude.use). */
{
/* Datos en IndexedDB */
const abre=new Promise((ok,mal)=>{const r=indexedDB.open('gastabonito',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
const mem=new Map(),oyen=new Set();
const carga=abre.then(db=>new Promise((ok,mal)=>{const c=db.transaction('docs').objectStore('docs').openCursor();c.onsuccess=()=>{const k=c.result;if(!k)return ok();mem.set(k.key,k.value);k.continue()};c.onerror=()=>mal(c.error)}));
const escribe=async(ruta,v)=>{await carga;const db=await abre;
  await new Promise((ok,mal)=>{const t=db.transaction('docs','readwrite'),s=t.objectStore('docs');v===undefined?s.delete(ruta):s.put(v,ruta);t.oncomplete=ok;t.onabort=t.onerror=()=>mal({code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'unavailable',message:String(t.error)})});
  v===undefined?mem.delete(ruta):mem.set(ruta,v);avisa(ruta)};
let cola=null;const tocadas=new Set();
const avisa=r=>{tocadas.add(r);cola??=setTimeout(()=>{cola=null;const t=[...tocadas];tocadas.clear();for(const o of oyen)if(t.some(o.mira))o.da()},0)};
const metadata={fromCache:false,hasPendingWrites:false},foto=(id,v)=>({id,exists:v!==undefined,data:()=>v===undefined?undefined:structuredClone(v),metadata});
const escucha=(mira,da,err)=>{const o={mira,da};oyen.add(o);carga.then(()=>oyen.has(o)&&da(),()=>err?.({code:'revoked'}));return()=>oyen.delete(o)};
const doc=ruta=>{const id=ruta.split('/').pop();return{id,path:ruta,get:async()=>{await carga;return foto(id,mem.get(ruta))},set:d=>escribe(ruta,structuredClone(d)),delete:()=>escribe(ruta),
  update:async d=>{await carga;const v=mem.get(ruta);if(!v)throw{code:'invalid_argument'};return escribe(ruta,{...v,...structuredClone(d)})},
  onSnapshot:(f,e)=>escucha(r=>r===ruta,()=>f(foto(id,mem.get(ruta))),e)}};
const collection=ruta=>{const hijo=r=>r.startsWith(ruta+'/')&&!r.slice(ruta.length+1).includes('/');
  return{path:ruta,doc:i=>doc(ruta+'/'+(i||crypto.randomUUID())),onSnapshot:(f,e)=>escucha(hijo,()=>{const docs=[...mem].filter(([k])=>hijo(k)).map(([k,v])=>foto(k.split('/').pop(),v));f({docs,size:docs.length,empty:!docs.length,metadata})},e)}};
navigator.storage?.persist?.().catch(()=>{});

/* Archivos: en el iPhone se abre el menú de compartir, con «Guardar en Archivos» */
const TIPO={xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',json:'application/json'};
const save=async({filename,data})=>{const type=TIPO[filename.split('.').pop()]||'application/octet-stream',f=new File([data],filename,{type}),tactil=matchMedia('(pointer:coarse)').matches;
  if(tactil&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return{status:'saved'}}catch(e){if(e.name==='AbortError')throw{code:'declined'}}
  const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return{status:'saved'}};

/* Gmail, solo lectura: la llave dura una hora y se queda en este teléfono */
const cliente=()=>String(window.GB_CLIENTE_GOOGLE||'').trim(),aqui=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},pon=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const GB=window.GB={volver:false,conectar(){const estado=crypto.randomUUID();pon('gb-estado',estado);
  location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:cliente(),redirect_uri:aqui(),response_type:'token',scope:'https://www.googleapis.com/auth/gmail.readonly',state:estado,include_granted_scopes:'false'})}};
{const h=new URLSearchParams(location.hash.slice(1)),est=h.get('state');
 if(est){if(est===lee('gb-estado')){if(h.get('access_token'))pon('gb-llave',{t:h.get('access_token'),hasta:Date.now()+(Number(h.get('expires_in'))||3600)*1000-6e4});GB.volver=true}pon('gb-estado',null);history.replaceState(null,'',location.pathname)}}
const pide=async(ruta)=>{const l=lee('gb-llave');
  if(!cliente())throw{code:'needs_reauth',texto:'Falta un paso para leer Gmail desde esta app: poner tu ID de cliente de Google en config.js. El archivo LEEME.md lo explica.'};
  if(!l||l.hasta<Date.now())throw{code:'needs_reauth',conectar:true,texto:'Da permiso para leer los avisos de tus bancos. Google lo pide de nuevo cada hora de uso.'};
  let r;try{r=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/'+ruta,{headers:{Authorization:'Bearer '+l.t}})}catch{throw{code:'server_unavailable',texto:'No hay conexión con Gmail. Revisa tu internet.'}}
  if(r.status===401){pon('gb-llave',null);throw{code:'needs_reauth',conectar:true,texto:'El permiso de Gmail caducó. Vuelve a conectarlo.'}}
  if(r.status===429||r.status>=500)throw{code:'rate_limited',retryable:true};
  if(r.status===403){const m=await r.text();if(/rate|quota/i.test(m)&&!/disabled|has not been used/i.test(m))throw{code:'rate_limited',retryable:true};throw{code:'tool_error',texto:/disabled|has not been used/i.test(m)?'Falta activar «Gmail API» en tu proyecto de Google Cloud.':'Google no dio permiso para leer tu correo. Conéctalo de nuevo y marca la casilla de Gmail.',conectar:true}}
  if(!r.ok)throw{code:'upstream_error'};return r.json()};
const cab=(m,n)=>m.payload?.headers?.find(h=>h.name.toLowerCase()===n)?.value||'';
const pasa=m=>({id:m.id,threadId:m.threadId,snippet:m.snippet||'',internalDate:m.internalDate,subject:cab(m,'subject'),sender:cab(m,'from')});
const texto=p=>{const b=t=>{const l=[p];while(l.length){const x=l.shift();if(x.mimeType===t&&x.body?.data)return new TextDecoder().decode(Uint8Array.from(atob(x.body.data.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));l.push(...(x.parts||[]))}return''};
  const h=b('text/html');if(!h)return b('text/plain');const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('style,script,head').forEach(x=>x.remove());
  const w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT),o=[];while(w.nextNode())o.push(w.currentNode.data);return o.join(' ')};
const callTool=async(_,t,i)=>{
  if(t==='search_threads'){const r=await pide('messages?'+new URLSearchParams({q:i.query,maxResults:'50',...(i.pageToken&&{pageToken:i.pageToken})})),l=[...(r.messages||[])],o=[];
    await Promise.all([0,1,2,3,4].map(async()=>{while(l.length){const m=pasa(await pide(`messages/${l.shift().id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`));o.push({id:m.id,messages:[m],messageCount:1})}}));
    return{payload:{threads:o,nextPageToken:r.nextPageToken}}}
  if(t==='get_message'){const m=await pide(`messages/${i.messageId}?format=full`);return{payload:{...pasa(m),plaintextBody:texto(m.payload)}}}
  throw{code:'bad_request'}};

const partes={db:{doc,collection},user:{id:async()=>'yo'},downloads:{save},mcp:{callTool}};
window.claude={use:async n=>partes[n]||null};

/* Instalación y uso sin conexión */
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),puesta=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
let dicho=false;try{dicho=!!sessionStorage.getItem('gb-instala')}catch{}
if(ios&&!puesta&&!dicho&&!GB.volver&&!/^#w=/.test(location.hash))addEventListener('DOMContentLoaded',()=>{const d=document.createElement('dialog');d.id='instala';
  d.innerHTML='<img src="icono-180.png" alt="" width="84" height="84" style="border-radius:20px"><h2 style="margin:12px 0 8px">Instala GastaBonito</h2><ol style="margin:0 0 14px;padding-left:22px;display:grid;gap:8px"><li>Toca <strong>Compartir</strong> en Safari (el cuadrado con la flecha).</li><li>Elige <strong>Añadir a pantalla de inicio</strong>.</li><li>Ábrela desde su icono y empieza ahí.</li></ol><p class="hint" style="margin-bottom:14px">Hazlo antes de registrar nada: lo que guardes en Safari no pasa a la app instalada.</p><button class="line" style="width:100%">Seguir en Safari</button>';
  document.body.append(d);d.querySelector('button').onclick=()=>{try{sessionStorage.setItem('gb-instala','1')}catch{}d.close()};d.showModal()});
}
