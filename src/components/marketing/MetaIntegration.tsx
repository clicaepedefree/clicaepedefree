import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {FunctionsHttpError} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
import {Card,CardContent,CardHeader,CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Checkbox} from '@/components/ui/checkbox';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {toast} from 'sonner';
export async function metaCall(store:string,action:string,body:Record<string,unknown>={}){
 const {data,error}=await supabase.functions.invoke('meta-marketing',{body:{store,action,...body}});
 if(error){let message=error.message;if(error instanceof FunctionsHttpError){const d=await error.context.json().catch(()=>null);message=d?.error||message;}throw new Error(message);}return data;
}
export function MetaConnection({store}:{store:string}){
 const qc=useQueryClient();const [page,setPage]=useState(''),[account,setAccount]=useState('');
 const q=useQuery({queryKey:['meta-connection',store],queryFn:()=>metaCall(store,'status')});
 const mutation=useMutation({mutationFn:(body:any)=>metaCall(store,body.action,body),onSuccess:()=>{qc.invalidateQueries({queryKey:['meta-connection',store]});qc.invalidateQueries({queryKey:['meta-jobs',store]});toast.success('Configuração Meta atualizada.');},onError:(e:Error)=>toast.error(e.message)});
 async function connect(){const popup=window.open('','meta-oauth','width=640,height=760');if(!popup){toast.error('Permita abrir a janela de conexão.');return;}try{const d=await metaCall(store,'start');popup.location.href=d.authorizationUrl;
 let timer:ReturnType<typeof setInterval>; const timeout=setTimeout(cleanup,10*60*1000);
 function cleanup(){window.removeEventListener('message',receive);clearInterval(timer);clearTimeout(timeout);}
 function receive(e:MessageEvent){if(e.origin!=='https://clicaepedefree.lovable.app'||e.source!==popup||e.data?.type!=='meta-oauth-complete')return;cleanup();qc.invalidateQueries({queryKey:['meta-connection',store]});toast.success('Conta autorizada. Confirme a Página e a conta de anúncios.');}
 window.addEventListener('message',receive);timer=setInterval(()=>{if(popup.closed)cleanup();},500);
 }catch(e:any){popup.close();toast.error(e.message);}}
 const c=q.data;
 return <Card><CardHeader><CardTitle className="text-base">Conta Meta desta loja</CardTitle></CardHeader><CardContent className="space-y-4">
 {q.isLoading?<p>Consultando conexão...</p>:q.error?<div role="alert"><p>{q.error.message}</p><Button variant="outline" onClick={()=>q.refetch()}>Tentar novamente</Button></div>:<>
 <Badge variant={c?.connected?'default':'secondary'}>{c?.connected?'Autorizada':'Não conectada'}</Badge>
 <p className="text-sm text-muted-foreground">Cada loja usa sua própria conta. A conexão não ativa anúncios nem gera gastos.</p>
 <Button onClick={connect} disabled={!c?.configured}>{c?.connected?'Reconectar conta Meta':'Conectar conta Meta'}</Button>
 {!c?.configured&&<p className="text-sm">O administrador precisa configurar o aplicativo Meta.</p>}
 {c?.connected&&<><div className="grid gap-3 sm:grid-cols-2"><div><Label>Página do Facebook</Label><Select value={page||c.pageId||''} onValueChange={setPage}><SelectTrigger aria-label="Página do Facebook"><SelectValue placeholder="Selecione a Página"/></SelectTrigger><SelectContent>{c.assets.pages.map((p:any)=><SelectItem key={p.id} value={p.id}>{p.name} ({p.id})</SelectItem>)}</SelectContent></Select></div><div><Label>Conta de anúncios</Label><Select value={account||c.accountId||''} onValueChange={setAccount}><SelectTrigger aria-label="Conta de anúncios"><SelectValue placeholder="Selecione a conta"/></SelectTrigger><SelectContent>{c.assets.accounts.map((a:any)=><SelectItem key={a.id} value={a.id}>{a.name} ({a.currency})</SelectItem>)}</SelectContent></Select></div></div>
 <Button disabled={mutation.isPending||!(page||c.pageId)||!(account||c.accountId)} onClick={()=>mutation.mutate({action:'select',pageId:page||c.pageId,accountId:account||c.accountId})}>Confirmar ativos da loja</Button>
 <Button variant="outline" disabled={mutation.isPending} onClick={()=>{if(window.confirm('Revogar a autorização Meta? Isso desconecta todas as lojas ligadas ao mesmo usuário Meta. Os anúncios na Meta continuarão no estado atual; pause-os antes, se desejar.'))mutation.mutate({action:'disconnect'});}}>Desconectar e revogar</Button>
 {!c.assets.pages.length||!c.assets.accounts.length?<p role="alert">A Meta não concedeu uma Página e uma conta de anúncios. Confira as permissões antes de reconectar.</p>:null}
 </>}
 <p className="text-xs text-muted-foreground">Nesta etapa, a criação pelo painel usa Facebook Feed e objetivo Tráfego. Instagram e otimização por compras ainda não estão habilitados.</p>
 </>}
 </CardContent></Card>;
}
export function MetaCampaigns({store,drafts}:{store:string;drafts:Array<{id:string;headline:string|null}>}){
 const qc=useQueryClient();const [draft,setDraft]=useState(''),[city,setCity]=useState(''),[locations,setLocations]=useState<any[]>([]),[location,setLocation]=useState(''),[category,setCategory]=useState(''),[consent,setConsent]=useState(false),[selected,setSelected]=useState<any>(null),[command,setCommand]=useState<'ACTIVE'|'PAUSED'>('ACTIVE'),[report,setReport]=useState<any>(null);
 const q=useQuery({queryKey:['meta-jobs',store],queryFn:()=>metaCall(store,'list'),retry:false});
 const mutation=useMutation({mutationFn:(body:any)=>metaCall(store,body.action,body),onSuccess:(d,body)=>{if(body.action==='locations')setLocations(d.locations);else if(body.action==='insights')setReport(d);else {qc.invalidateQueries({queryKey:['meta-jobs',store]});setSelected(null);toast.success(body.action==='create'?'Campanha criada e pausada.':'Status consultado e atualizado na Meta.');}},onError:(e:Error)=>{toast.error(e.message);qc.invalidateQueries({queryKey:['meta-jobs',store]});}});
 return <div className="space-y-4"><Card><CardHeader><CardTitle className="text-base">Enviar rascunho como campanha pausada</CardTitle></CardHeader><CardContent className="space-y-3">
 <Select value={draft} onValueChange={setDraft}><SelectTrigger aria-label="Rascunho da campanha"><SelectValue placeholder="Escolha o rascunho"/></SelectTrigger><SelectContent>{drafts.map(d=><SelectItem key={d.id} value={d.id}>{d.headline||'Sem título'}</SelectItem>)}</SelectContent></Select>
 <p className="text-xs text-muted-foreground">Pesquise a mesma cidade informada no rascunho e confirme o resultado retornado pela Meta.</p>
 <div className="flex gap-2"><Input aria-label="Pesquisar cidade na Meta" placeholder="Cidade do rascunho" value={city} onChange={e=>{setCity(e.target.value);setLocation('');setLocations([]);}}/><Button variant="outline" disabled={mutation.isPending||city.length<2} onClick={()=>mutation.mutate({action:'locations',city})}>Buscar cidade</Button></div>
 {locations.length>0&&<Select value={location} onValueChange={setLocation}><SelectTrigger aria-label="Cidade concedida pela Meta"><SelectValue placeholder="Confirme a cidade"/></SelectTrigger><SelectContent>{locations.map(l=><SelectItem key={l.key} value={String(l.key)}>{l.name} — {l.region}</SelectItem>)}</SelectContent></Select>}
 <Select value={category} onValueChange={setCategory}><SelectTrigger aria-label="Categoria especial do anúncio"><SelectValue placeholder="Declare a categoria do anúncio"/></SelectTrigger><SelectContent><SelectItem value="NONE">Não envolve moradia, emprego, serviços financeiros ou política</SelectItem><SelectItem value="SPECIAL">Envolve uma categoria especial</SelectItem></SelectContent></Select>
 {category==='SPECIAL'&&<p role="alert">Configure esse anúncio diretamente no Gerenciador de Anúncios.</p>}
 <label className="flex gap-2 items-start text-sm"><Checkbox checked={consent} onCheckedChange={v=>setConsent(v===true)} aria-label="Autorizar envio do anúncio à Meta"/>Revisei o rascunho e autorizo enviar sua imagem, texto, público e orçamento à Meta. A campanha será criada pausada.</label>
 <Button disabled={mutation.isPending||!draft||!location||category!=='NONE'||!consent} onClick={()=>mutation.mutate({action:'create',draftId:draft,locationKey:location,specialCategory:category,approved:true})}>{mutation.isPending?'Processando...':'Criar campanha pausada'}</Button>
 <p className="text-xs text-muted-foreground">O pagamento dos anúncios é feito à Meta. Nunca informe cartão neste painel.</p>
 </CardContent></Card>
 <Card><CardHeader><CardTitle className="text-base">Campanhas e resultados</CardTitle></CardHeader><CardContent className="space-y-4">
 {q.error?<p role="alert">{q.error.message}</p>:q.isLoading?<p>Consultando campanhas...</p>:!q.data?.jobs.length?<p>Nenhuma campanha enviada por esta loja.</p>:q.data.jobs.map((j:any)=><div key={j.id} className="border rounded-lg p-4 space-y-2"><p className="font-medium">{j.snapshot.draft.headline}</p><Badge variant="outline">{{paused:'Pausada',active:'Ativa',preparing:'Em preparação',needs_review:'Precisa de revisão'}[j.status]||j.status}</Badge>
 {j.snapshot.verified&&<p className="text-xs text-muted-foreground">Última leitura Meta: campanha {j.snapshot.verified.campaign.status} · conjunto {j.snapshot.verified.adset.status} · anúncio {j.snapshot.verified.ad.status}. Ativo não significa entrega confirmada.</p>}
 <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={mutation.isPending||!j.steps.ad} onClick={()=>{setSelected(j);setCommand('ACTIVE');}}>Ativar / retomar</Button><Button variant="outline" disabled={mutation.isPending||!j.steps.ad} onClick={()=>{setSelected(j);setCommand('PAUSED');}}>Pausar</Button><Button variant="outline" disabled={mutation.isPending||!j.steps.ad} onClick={()=>mutation.mutate({action:'insights',jobId:j.id})}>Ver resultados</Button></div>
 <p className="text-xs">{j.snapshot.draft.daily_budget_cents/100} BRL/dia · {j.snapshot.draft.duration_days} dias</p>
 </div>)}
 <Button variant="ghost" onClick={()=>q.refetch()}>Atualizar lista</Button>
 <p className="text-sm text-muted-foreground">Resultados consultados para os últimos 30 dias, com cache de 15 minutos. Pedidos atribuídos não estão disponíveis sem Pixel validado.</p>
 {report&&<div role="status" className="rounded-lg bg-muted p-4">{report.result.data.length?report.result.data.map((r:any,i:number)=><div key={i}>Investimento: {r.spend} {report.result.currency} · Impressões: {r.impressions} · Cliques no link: {r.inline_link_clicks||'0'} · CPC (todos os cliques): {r.cpc||'—'} · CTR: {r.ctr||'—'}%</div>):'A Meta não registrou entrega neste período.'}</div>}
 </CardContent></Card>
 <Dialog open={!!selected} onOpenChange={v=>{if(!v)setSelected(null);}}><DialogContent><DialogHeader><DialogTitle>{command==='ACTIVE'?'Ativar campanha na Meta?':'Pausar campanha na Meta?'}</DialogTitle><DialogDescription>{command==='ACTIVE'?`A ativação poderá gerar gastos de ${selected?.snapshot.draft.daily_budget_cents/100} BRL por dia na sua conta Meta. A Meta ainda pode recusar por pagamento, permissões ou revisão.`:'Vamos consultar o status real e solicitar a pausa de campanha, conjunto e anúncio.'}</DialogDescription></DialogHeader><Button disabled={mutation.isPending} onClick={()=>mutation.mutate({action:'control',jobId:selected.id,command,approved:true})}>Confirmar {command==='ACTIVE'?'ativação':'pausa'}</Button></DialogContent></Dialog>
 </div>;
}
