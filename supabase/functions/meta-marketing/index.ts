import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
import { PRODUCTION, REDIRECT, CONFIG_ID, VERSION, campaignInput, visibleConnection, ownedStore, freshCache, requireActivation, fields, definitiveRejection } from './core.ts';
import { graph, all, hash, encrypt, decrypt, exchange, MetaError } from './provider.ts';
const schema=z.object({action:z.enum(['status','start','complete','select','locations','create','list','control','insights','disconnect']),store:z.uuid(),code:z.string().min(1).max(4096).optional(),state:z.string().min(1).max(256).optional(),pageId:z.string().regex(/^\d+$/).optional(),accountId:z.string().regex(/^\d+$/).optional(),draftId:z.uuid().optional(),jobId:z.uuid().optional(),locationKey:z.string().regex(/^\d+$/).optional(),city:z.string().min(2).max(100).optional(),command:z.enum(['ACTIVE','PAUSED']).optional(),specialCategory:z.enum(['NONE','HOUSING','EMPLOYMENT','FINANCIAL_PRODUCTS_SERVICES','ISSUES_ELECTIONS_POLITICS']).optional(),approved:z.literal(true).optional()});
const headers={...corsHeaders,'Cache-Control':'no-store'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
function checked(result:any) { if(result.error) throw new Error('Não foi possível salvar ou consultar os dados da integração.'); return result.data; }
Deno.serve(async req=>{
 if(req.method==='OPTIONS') return new Response('ok',{headers});
 if(req.method!=='POST') return reply({error:'Método inválido.'},405);
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
 let jobId:string|undefined;
 try {
  const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]; if(!token) return reply({error:'Entre para continuar.'},401);
  const {data:{user},error}=await client.auth.getUser(token); if(error||!user) return reply({error:'Sessão inválida.'},401);
  const parsed=schema.safeParse(await req.json().catch(()=>null)); if(!parsed.success) return reply({error:'Confira os dados enviados.'},400);
  const b=parsed.data;
  const store=checked(await client.from('restaurants').select('id,user_id,slug,name').eq('id',b.store).maybeSingle());
  if(!ownedStore(store,user.id)) return reply({error:'Você não tem acesso a esta loja.'},403);
  const audit=async(action:string,details:Record<string,any>={})=>checked(await client.from('meta_audit_logs').insert({restaurant_id:b.store,actor_id:user.id,action,details}));
  const connection=checked(await client.from('meta_connections').select('*').eq('restaurant_id',b.store).maybeSingle());
  if(b.action==='status') return reply({...visibleConnection(connection),configured:!!Deno.env.get('META_APP_ID')&&!!Deno.env.get('META_APP_SECRET'),redirectUri:REDIRECT});
  if(b.action==='start') {
   const appId=Deno.env.get('META_APP_ID'); if(!appId||!Deno.env.get('META_APP_SECRET')) return reply({error:'O aplicativo Meta ainda precisa ser configurado.'},503);
   const state=crypto.randomUUID()+crypto.randomUUID();
   checked(await client.from('meta_oauth_states').insert({state_hash:await hash(state),restaurant_id:b.store,user_id:user.id,expires_at:new Date(Date.now()+10*60000).toISOString()}));
   const url=new URL(`https://www.facebook.com/${VERSION}/dialog/oauth`); url.search=new URLSearchParams({client_id:appId,redirect_uri:REDIRECT,state,config_id:CONFIG_ID,response_type:'code'}).toString();
   await audit('oauth_started'); return reply({authorizationUrl:url.toString()});
  }
  if(b.action==='complete') {
   if(!b.code||!b.state) return reply({error:'Autorização incompleta.'},400);
   // Verify caller binding before atomically consuming, so another store cannot burn the state.
   const pending=checked(await client.from('meta_oauth_states').select('*').eq('state_hash',await hash(b.state)).eq('user_id',user.id).eq('restaurant_id',b.store).maybeSingle());
   if(!pending) return reply({error:'Autorização inválida.'},400);
   const consumed=checked(await client.rpc('meta_consume_oauth_state',{_hash:await hash(b.state)}));
   if(!consumed?.length) return reply({error:'Autorização expirada ou já utilizada. Conecte novamente.'},400);
   const result=await exchange(b.code,REDIRECT); const access=result.access_token;
   const me=await graph('me',access,'GET',{fields:'id'});
   const pages=await all('me/accounts',access,{fields:'id,name,tasks'});
   const accounts=await all('me/adaccounts',access,{fields:'id,name,account_id,currency,timezone_name,account_status,user_tasks'});
   const assets={pages:pages.map(p=>({id:p.id,name:p.name,tasks:p.tasks??[]})),accounts:accounts.map(a=>({id:a.id,name:a.name,account_id:a.account_id,currency:a.currency,timezone_name:a.timezone_name,account_status:a.account_status,user_tasks:a.user_tasks??[]}))};
   // Explicit asset confirmation after every consent; never silently switch an existing account.
   checked(await client.from('meta_connections').upsert({restaurant_id:b.store,user_id:user.id,meta_user_id:me.id,token_ciphertext:await encrypt(access,b.store),expires_at:result.expires_in?new Date(Date.now()+result.expires_in*1000).toISOString():null,assets,page_id:null,account_id:null,currency:null,timezone_name:null,updated_at:new Date().toISOString()}));
   await audit('oauth_completed',{pages:pages.length,accounts:accounts.length}); return reply({connected:true,assets});
  }
  if(!connection) return reply({error:'Conecte a conta Meta desta loja.'},409);
  if(connection.expires_at&&Date.parse(connection.expires_at)<=Date.now()) return reply({error:'A autorização Meta expirou. Reconecte sua conta.',reconnectRequired:true},401);
  const access=await decrypt(connection.token_ciphertext,b.store);
  if(b.action==='select') {
   if(!b.pageId||!b.accountId) return reply({error:'Selecione a Página e a conta de anúncios.'},400);
   const page=connection.assets.pages.find((p:any)=>p.id===b.pageId); const account=connection.assets.accounts.find((a:any)=>a.id===b.accountId);
   if(!page||!account) return reply({error:'Selecione somente ativos concedidos nesta autorização.'},403);
   if(!page.tasks.some((t:string)=>['ADVERTISE','PROFILE_PLUS_ADVERTISE','PROFILE_PLUS_FULL_CONTROL','MANAGE'].includes(t))||!account.user_tasks.some((t:string)=>['MANAGE','ADVERTISE'].includes(t))) return reply({error:'Seu acesso à Página e à conta precisa permitir anunciar.'},403);
   const actual=await graph(account.id,access,'GET',{fields:'id,currency,timezone_name,account_status'});
   if(actual.currency!=='BRL') return reply({error:'Selecione uma conta em reais (BRL) para usar o orçamento deste painel.'},400);
   await graph(page.id,access,'GET',{fields:'id,name'});
   checked(await client.from('meta_connections').update({page_id:page.id,account_id:actual.id,currency:actual.currency,timezone_name:actual.timezone_name}).eq('restaurant_id',b.store));
   await audit('assets_selected',{pageId:page.id,accountId:actual.id}); return reply({saved:true});
  }
  if(b.action==='disconnect') {
   const permission=await graph('me/permissions',access,'DELETE'); if(permission.success!==true) throw new Error('A Meta ainda não confirmou a revogação.');
   // A Meta grant is user-wide, so remove every local store using that same app-scoped identity.
   const linked=checked(await client.from('meta_connections').select('restaurant_id').eq('meta_user_id',connection.meta_user_id));
   const ids=linked.map((r:any)=>r.restaurant_id);
   checked(await client.from('meta_campaign_jobs').delete().in('restaurant_id',ids));
   checked(await client.from('meta_oauth_states').delete().in('restaurant_id',ids));
   checked(await client.from('meta_connections').delete().eq('meta_user_id',connection.meta_user_id));
   await audit('disconnected',{revoked:true}); return reply({disconnected:true});
  }
  if(!connection.account_id||!connection.page_id) return reply({error:'Confirme a Página e a conta de anúncios.'},409);
  if(b.action==='locations') { if(!b.city) return reply({error:'Digite a cidade.'},400); const rows=await all('search',access,{type:'adgeolocation',q:b.city,location_types:['city'],country_code:'BR'}); return reply({locations:rows.map(r=>({key:r.key,name:r.name,region:r.region,country:r.country_code}))}); }
  if(b.action==='list') { const jobs=checked(await client.from('meta_campaign_jobs').select('id,draft_id,status,steps,inflight,created_at,snapshot,account_id').eq('restaurant_id',b.store).order('created_at',{ascending:false}).limit(100)); return reply({jobs}); }
  if(b.action==='create') {
   if(!b.draftId||!b.locationKey||!b.specialCategory||!b.approved) return reply({error:'Confirme a cidade, a categoria especial e o envio da imagem à Meta.'},400);
   if(b.specialCategory!=='NONE') return reply({error:'Anúncios de categorias especiais precisam ser configurados no Gerenciador de Anúncios nesta etapa.'},400);
   const draft=checked(await client.from('ad_drafts').select('*').eq('id',b.draftId).eq('restaurant_id',b.store).maybeSingle());
   if(!draft) return reply({error:'Rascunho não encontrado.'},404);
   const product=checked(await client.from('products').select('image_url').eq('id',draft.product_id).eq('restaurant_id',b.store).maybeSingle());
   if(!product?.image_url) return reply({error:'O prato precisa de uma imagem para anunciar.'},400);
   const validLocations=await all('search',access,{type:'adgeolocation',q:draft.targeting.city,location_types:['city'],country_code:'BR'});
   if(!validLocations.some(l=>String(l.key)===b.locationKey&&l.country_code==='BR')) return reply({error:'Selecione uma cidade brasileira retornada pela Meta.'},400);
   campaignInput(draft,store.slug,crypto.randomUUID(),b.locationKey);
   const newId=crypto.randomUUID();
   checked(await client.from('meta_campaign_jobs').upsert({id:newId,restaurant_id:b.store,draft_id:draft.id,account_id:connection.account_id,page_id:connection.page_id,snapshot:{draft,slug:store.slug,image:product.image_url,locationKey:b.locationKey,specialCategory:b.specialCategory}}, {onConflict:'restaurant_id,draft_id',ignoreDuplicates:true}));
   const existing=checked(await client.from('meta_campaign_jobs').select('id').eq('restaurant_id',b.store).eq('draft_id',draft.id).single()); jobId=existing.id;
   const claimed=checked(await client.rpc('meta_claim_job',{_id:jobId,_store:b.store})); const job=claimed?.[0];
   if(!job) return reply({error:'Esta campanha já está em processamento. Atualize a lista em alguns minutos.'},409);
   if(job.account_id!==connection.account_id||job.page_id!==connection.page_id) throw new Error('Este rascunho está vinculado à conta anterior. Crie um novo rascunho.');
   const s=job.steps; const input=campaignInput(job.snapshot.draft,job.snapshot.slug,job.id,job.snapshot.locationKey);
   const save=async()=>checked(await client.from('meta_campaign_jobs').update({steps:s,inflight:job.inflight,updated_at:new Date().toISOString()}).eq('id',job.id));
   const step=async(key:string,edge:string,payload:any)=>{
    if(s[key]) return;
    const name=`${input.name}-${key}`;
    // Persist intent before sending. A lost response is reconciled, not blindly repeated.
    if(job.inflight===key) {
     if(key==='image') throw new Error('O envio da imagem ficou sem confirmação. Verifique no Gerenciador de Anúncios antes de continuar.');
     const found=(await all(`${job.account_id}/${edge}`,access,{fields:'id,name'})).filter(r=>r.name===name);
     if(found.length!==1) throw new Error('Uma etapa ficou sem confirmação. Confira no Gerenciador de Anúncios; não vamos duplicar a campanha.');
     s[key]=found[0].id; job.inflight=null; await save(); return;
    }
    job.inflight=key; await save();
    let result:any;
    try { result=await graph(`${job.account_id}/${edge}`,access,'POST',{...payload,...(key!=='image'?{name}:{})}); }
    catch(e) { if(e instanceof MetaError && definitiveRejection(e.status)) { job.inflight=null; await save(); } throw e; }
    const id=key==='image'?(Object.values(result.images??{})[0] as {hash?:string}|undefined)?.hash:result.id;
    if(!id) throw new Error('A Meta não retornou a confirmação da etapa.');
    s[key]=id;job.inflight=null;await save();
   };
   await step('image','adimages',{url:job.snapshot.image});
   await step('campaign','campaigns',{objective:'OUTCOME_TRAFFIC',special_ad_categories:[],status:'PAUSED',is_adset_budget_sharing_enabled:false});
   await step('adset','adsets',{campaign_id:s.campaign,daily_budget:input.budget,billing_event:'IMPRESSIONS',optimization_goal:'LINK_CLICKS',bid_strategy:'LOWEST_COST_WITHOUT_CAP',destination_type:'WEBSITE',targeting:input.targeting,status:'PAUSED',end_time:Math.floor(Date.now()/1000)+input.duration*86400});
   await step('creative','adcreatives',{object_story_spec:{page_id:job.page_id,link_data:{link:input.link,message:job.snapshot.draft.primary_text,name:job.snapshot.draft.headline,image_hash:s.image,call_to_action:{type:job.snapshot.draft.cta,value:{link:input.link}}}}});
   await step('ad','ads',{adset_id:s.adset,creative:{creative_id:s.creative},status:'PAUSED'});
   const actual={campaign:await graph(s.campaign,access,'GET',{fields:fields.campaign}),adset:await graph(s.adset,access,'GET',{fields:fields.adset}),ad:await graph(s.ad,access,'GET',{fields:fields.ad})};
   if([actual.campaign,actual.adset,actual.ad].some(r=>r.status!=='PAUSED')) throw new Error('A Meta retornou um estado diferente de pausado. Confira antes de ativar.');
   checked(await client.from('meta_campaign_jobs').update({status:'paused',lease_until:null,snapshot:{...job.snapshot,verified:actual}}).eq('id',job.id));
   await audit('campaign_created_paused',{jobId:job.id,steps:s}); jobId=undefined; return reply({created:true,jobId:job.id,actual});
  }
  if(!b.jobId) return reply({error:'Selecione a campanha.'},400);
  const job=checked(await client.from('meta_campaign_jobs').select('*').eq('id',b.jobId).eq('restaurant_id',b.store).maybeSingle());
  if(!job||job.account_id!==connection.account_id) return reply({error:'Campanha não pertence à conta selecionada desta loja.'},403);
  requireActivation(job.steps);
  if(b.action==='insights') {
   const cache=checked(await client.from('meta_insights_cache').select('*').eq('job_id',job.id).maybeSingle()); if(freshCache(cache)) return reply({result:cache.result,cached:true,fetchedAt:cache.fetched_at});
   const result=await graph(`${job.steps.campaign}/insights`,access,'GET',{fields:'spend,impressions,clicks,inline_link_clicks,cpc,ctr',date_preset:'last_30d'});
   checked(await client.from('meta_insights_cache').upsert({job_id:job.id,result:{data:result.data??[],currency:connection.currency,timezone:connection.timezone_name},fetched_at:new Date().toISOString()})); return reply({result:{data:result.data??[],currency:connection.currency,timezone:connection.timezone_name},cached:false});
  }
  if(b.action==='control') {
   if(!b.command||!b.approved) return reply({error:'Confirme a alteração de status.'},400);
   const claim=checked(await client.rpc('meta_claim_job',{_id:job.id,_store:b.store})); if(!claim?.length) return reply({error:'A campanha está em processamento.'},409); jobId=job.id;
   const before={campaign:await graph(job.steps.campaign,access,'GET',{fields:fields.campaign}),adset:await graph(job.steps.adset,access,'GET',{fields:fields.adset}),ad:await graph(job.steps.ad,access,'GET',{fields:fields.ad})};
   await audit('status_change_requested',{jobId:job.id,command:b.command,before});
   if(b.command==='ACTIVE'&&Date.parse(before.adset.end_time)<=Date.now()) throw new Error('Esta campanha já terminou. Crie um novo rascunho com novo período.');
   // Parent pauses first, activation last. Partial changes remain visible in the audit/read-back.
   const keys=b.command==='ACTIVE'?['ad','adset','campaign']:['campaign','adset','ad'];
   for(const k of keys) { await graph(job.steps[k],access,'POST',{status:b.command}); await audit('object_status_changed',{jobId:job.id,object:k,status:b.command}); }
   const actual={campaign:await graph(job.steps.campaign,access,'GET',{fields:fields.campaign}),adset:await graph(job.steps.adset,access,'GET',{fields:fields.adset}),ad:await graph(job.steps.ad,access,'GET',{fields:fields.ad})};
   checked(await client.from('meta_campaign_jobs').update({status:b.command==='ACTIVE'?'active':'paused',lease_until:null,snapshot:{...job.snapshot,verified:actual}}).eq('id',job.id)); jobId=undefined;
   await audit('status_verified',{jobId:job.id,actual}); return reply({actual});
  }
  return reply({error:'Ação inválida.'},400);
 }catch(e){
  if(jobId) await client.from('meta_campaign_jobs').update({lease_until:null,status:'needs_review'}).eq('id',jobId);
  const m=e instanceof Error?e.message:'Não foi possível concluir a operação.';
  if(e instanceof MetaError) return reply({error:m,providerStatus:e.status,reconnectRequired:e.code===190},e.status>=500?502:400);
  console.error('meta-marketing failed',{message:m}); return reply({error:m},400);
 }
});
