import {assertEquals} from 'https://deno.land/std@0.224.0/assert/mod.ts';
const store='22222222-2222-4222-8222-222222222222';
let handler:(r:Request)=>Promise<Response>;
Deno.serve=((h:any)=>{handler=h;return {shutdown:async()=>{}};}) as any;
Deno.env.set('SUPABASE_URL','http://local.test');Deno.env.set('SUPABASE_SERVICE_ROLE_KEY','unit-test-only');Deno.env.set('META_APP_ID','123456');Deno.env.set('META_APP_SECRET','unit-test-only');Deno.env.set('META_TOKEN_ENCRYPTION_KEY','unit-test-only');
await import('./index.ts');
const realFetch=globalThis.fetch;
let requests:string[]=[];let owner='user-a';let states:any[]=[];
function json(data:any,status=200){return Response.json(data,{status});}
globalThis.fetch=async(input:any,init?:any)=>{
 const url=String(input instanceof Request?input.url:input);requests.push(url);
 if(url.includes('/auth/v1/user'))return json({id:'user-a',aud:'authenticated',email:'test@example.test'});
 if(url.includes('/rest/v1/restaurants'))return json({id:store,user_id:owner,slug:'loja',name:'Loja'});
 if(url.includes('/rest/v1/meta_connections'))return new Response('null',{headers:{'Content-Type':'application/json'}});
 if(url.includes('/rest/v1/meta_oauth_states')){if(init?.method==='POST'){states.push(JSON.parse(init.body));return new Response(null,{status:201});}return json(states[0]??null);}
 if(url.includes('/rpc/meta_consume_oauth_state')){const unused=states.filter(s=>!s.used_at);for(const s of unused)s.used_at='used';return json(unused);}
 if(url.includes('/rest/v1/meta_audit_logs'))return new Response(null,{status:201});
 if(url.includes('graph.facebook.com'))return json({error:{message:'Test refusal'}},400);
 throw new Error('Unexpected test request '+url);
};
function req(body:any,auth=true){return new Request('http://local.test/functions/v1/meta-marketing',{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer unit-test-only'}:{})},body:JSON.stringify(body)});}
Deno.test('anonymous caller cannot use the Meta endpoint',async()=>{requests=[];const r=await handler(req({action:'start',store},false));assertEquals(r.status,401);assertEquals(requests.length,0);});
Deno.test('another store owner is denied before Meta access',async()=>{owner='user-b';requests=[];const r=await handler(req({action:'start',store}));assertEquals(r.status,403);assertEquals(requests.some(u=>u.includes('graph.facebook.com')),false);owner='user-a';});
Deno.test('OAuth starts with one production redirect and hashed state bound to the owner',async()=>{states=[];const r=await handler(req({action:'start',store}));assertEquals(r.status,200);const d=await r.json();const u=new URL(d.authorizationUrl);assertEquals(u.searchParams.get('redirect_uri'),'https://clicaepedefree.lovable.app/oauth/meta/return');assertEquals(u.searchParams.get('config_id'),'1223324736817761');assertEquals(states[0].restaurant_id,store);assertEquals(states[0].user_id,'user-a');assertEquals(states[0].state_hash.length,64);assertEquals(states[0].state_hash===u.searchParams.get('state'),false);});
Deno.test('consumed state is not exchanged a second time',async()=>{states=[{state_hash:'unused-test-hash',restaurant_id:store,user_id:'user-a',used_at:'used'}];requests=[];const r=await handler(req({action:'complete',store,code:'test-code',state:'test-state'}));assertEquals(r.status,400);assertEquals(requests.some(u=>u.includes('oauth/access_token')),false);});
Deno.test('CORS preflight permits browser requests',async()=>{const r=await handler(new Request('http://local.test',{method:'OPTIONS'}));assertEquals(r.status,200);assertEquals(r.headers.get('access-control-allow-origin'),'*');});
Deno.test('cleanup test mock',()=>{globalThis.fetch=realFetch;});
