import { VERSION } from './core.ts';
export class MetaError extends Error { constructor(public status: number, public code: number | undefined, message: string) { super(message); } }
export async function hash(value: string) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))), x=>x.toString(16).padStart(2,'0')).join(''); }
async function key() { const secret=Deno.env.get('META_TOKEN_ENCRYPTION_KEY'); if(!secret) throw new Error('Proteção de tokens não configurada.'); return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret)),'AES-GCM',false,['encrypt','decrypt']); }
export async function encrypt(text:string,store:string) { const iv=crypto.getRandomValues(new Uint8Array(12)); const data=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(store)},await key(),new TextEncoder().encode(text))); return btoa(String.fromCharCode(...iv,...data)); }
export async function decrypt(text:string,store:string) { const b=Uint8Array.from(atob(text),c=>c.charCodeAt(0)); return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(store)},await key(),b.slice(12))); }
export async function proof(token:string) { const secret=Deno.env.get('META_APP_SECRET'); if(!secret) throw new Error('App Secret da Meta não configurado.'); const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']); return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join(''); }
export async function graph(path:string,token:string,method='GET',params:Record<string,any>={}) {
 const url=new URL(`https://graph.facebook.com/${VERSION}/${path}`);
 const headers:Record<string,string>={Authorization:`Bearer ${token}`};
 const p=new URLSearchParams({appsecret_proof:await proof(token)});
 for(const [k,v] of Object.entries(params)) p.set(k,typeof v==='object'?JSON.stringify(v):String(v));
 let body:URLSearchParams|undefined;
 if(method==='GET') url.search=p.toString(); else { body=p; headers['Content-Type']='application/x-www-form-urlencoded'; }
 let response:Response;
 try { response=await fetch(url,{method,headers,body,signal:AbortSignal.timeout(25000)}); } catch { throw new MetaError(502,undefined,'A Meta não respondeu. A operação pode ter sido recebida; confira o estado antes de repetir.'); }
 const data=await response.json().catch(()=>({}));
 if(!response.ok || data.error) { const e=data.error??{}; console.error('Meta failure',{status:response.status,code:e.code,subcode:e.error_subcode,trace:e.fbtrace_id}); throw new MetaError(response.ok?400:response.status,e.code,e.error_user_msg||e.message||'A Meta recusou a operação.'); }
 return data;
}
export async function all(path:string,token:string,params:Record<string,any>={}) {
 const rows:any[]=[]; let after:string|undefined;
 for(let page=0;page<50;page++) { const d=await graph(path,token,'GET',{...params,limit:100,...(after?{after}:{})}); rows.push(...(d.data??[])); if(!d.paging?.next) return rows; after=d.paging?.cursors?.after; if(!after) break; }
 throw new Error('A lista de ativos é grande demais ou incompleta. A seleção não foi alterada.');
}
export async function exchange(code:string,redirect:string) {
 const id=Deno.env.get('META_APP_ID'),secret=Deno.env.get('META_APP_SECRET'); if(!id||!secret) throw new Error('Configure o aplicativo Meta antes de conectar.');
 const url=new URL(`https://graph.facebook.com/${VERSION}/oauth/access_token`);
 // Secrets go in the POST body, never in a logged URL.
 const response=await fetch(url,{method:'POST',body:new URLSearchParams({client_id:id,client_secret:secret,redirect_uri:redirect,code}),signal:AbortSignal.timeout(25000)});
 const data=await response.json().catch(()=>({})); if(!response.ok||!data.access_token) throw new Error('A autorização expirou ou foi recusada. Conecte novamente.'); return data;
}
