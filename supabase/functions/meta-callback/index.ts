import {createClient} from 'npm:@supabase/supabase-js@2';
import {corsHeaders} from 'npm:@supabase/supabase-js@2/cors';
const headers={...corsHeaders,'Cache-Control':'no-store'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const decode=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
async function signed(s:string,secret:string){const parts=s.split('.');if(parts.length!==2) throw new Error('Assinatura inválida.');const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);if(!await crypto.subtle.verify('HMAC',k,decode(parts[0]),new TextEncoder().encode(parts[1])))throw new Error('Assinatura inválida.');const p=JSON.parse(new TextDecoder().decode(decode(parts[1])));if(p.algorithm!=='HMAC-SHA256'||typeof p.user_id!=='string'||!/^\d+$/.test(p.user_id))throw new Error('Dados inválidos.');return p;}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers});
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
 const url=new URL(req.url);
 try{
  if(req.method==='GET'){
   const code=url.searchParams.get('receipt');if(!code||!/^[0-9a-f-]{36}$/i.test(code))return reply({error:'Comprovante inválido.'},400);
   const r=await client.from('meta_deletion_receipts').select('completed_at').eq('confirmation_code',code).maybeSingle();if(r.error)throw r.error;if(!r.data)return reply({error:'Comprovante não encontrado.'},404);
   return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Exclusão de dados Meta</title><body><h1>Dados Meta excluídos</h1><p>A autorização, os ativos e os dados de campanhas associados foram removidos do Clica e Pede.</p><p>Os anúncios existentes na Meta não foram excluídos ou pausados. Gerencie-os no Gerenciador de Anúncios.</p></body></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
  }
  if(req.method!=='POST')return reply({error:'Método inválido.'},405);
  const secret=Deno.env.get('META_APP_SECRET');if(!secret)return reply({error:'Integração não configurada.'},503);
  const form=await req.formData();const raw=form.get('signed_request');if(typeof raw!=='string'||raw.length>16384)return reply({error:'Dados inválidos.'},400);
  const payload=await signed(raw,secret);
  const linked=await client.from('meta_connections').select('restaurant_id').eq('meta_user_id',payload.user_id);if(linked.error)throw linked.error;
  const ids=linked.data.map(r=>r.restaurant_id);
  if(ids.length){for(const table of ['meta_audit_logs','meta_campaign_jobs','meta_oauth_states']){const r=await client.from(table).delete().in('restaurant_id',ids);if(r.error)throw r.error;}}
  const gone=await client.from('meta_connections').delete().eq('meta_user_id',payload.user_id);if(gone.error)throw gone.error;
  const receipt=await client.from('meta_deletion_receipts').insert({}).select('confirmation_code').single();if(receipt.error)throw receipt.error;
  return reply({url:`${Deno.env.get('SUPABASE_URL')}/functions/v1/meta-callback?receipt=${receipt.data.confirmation_code}`,confirmation_code:receipt.data.confirmation_code});
 }catch{return reply({error:'Não foi possível validar ou concluir a solicitação.'},400);}
});
