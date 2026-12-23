import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '@/hooks/useAuth';
import {metaCall} from '@/components/marketing/MetaIntegration';
export default function MetaOAuthReturn(){
 const {user,restaurant,loading}=useAuth();const started=useRef(false);const [message,setMessage]=useState('Concluindo autorização da Meta...');
 useEffect(()=>{if(loading||started.current)return;if(!user||!restaurant){setMessage('Entre no painel da loja nesta janela e conecte novamente.');return;}started.current=true;const params=new URLSearchParams(window.location.search);const code=params.get('code'),state=params.get('state');window.history.replaceState({},'',window.location.pathname);if(!code||!state){setMessage('Autorização cancelada ou incompleta. Volte ao painel e tente novamente.');return;}
 metaCall(restaurant.id,'complete',{code,state}).then(()=>{setMessage('Conta autorizada. Volte ao painel para confirmar a Página e a conta de anúncios.');window.opener?.postMessage({type:'meta-oauth-complete'},'https://clicaepedefree.lovable.app');}).catch(e=>setMessage(e.message));},[loading,user,restaurant]);
 return <main className="max-w-xl mx-auto p-8 space-y-4"><h1 className="text-xl font-semibold">Conexão Meta</h1><p role="status">{message}</p><Link className="text-primary underline" to="/admin/marketing">Voltar ao Marketing</Link></main>;
}
