// @ts-expect-error bun test runtime module
import {describe,expect,test} from 'bun:test';
import {campaignInput,visibleConnection,ownedStore,freshCache,requireActivation,REDIRECT,CONFIG_ID,definitiveRejection} from '../../supabase/functions/meta-marketing/core';
const draft={objective:'OUTCOME_TRAFFIC',daily_budget_cents:2000,duration_days:7,headline:'Pizza',primary_text:'Peça pizza',targeting:{city:'São Paulo',radius_km:17,age_min:18,age_max:65}};
describe('Meta por loja',()=>{
 test('recusa definitiva libera a etapa, timeout exige reconciliação',()=>{expect(definitiveRejection(400)).toBe(true);expect(definitiveRejection(403)).toBe(true);expect(definitiveRejection(502)).toBe(false);expect(definitiveRejection(200)).toBe(false);});
 test('somente o dono pode usar a conexão da loja',()=>{expect(ownedStore({user_id:'a'},'a')).toBe(true);expect(ownedStore({user_id:'b'},'a')).toBe(false);expect(ownedStore(null,'a')).toBe(false);});
 test('não expõe token nem identidade privada no status',()=>{const c=visibleConnection({token_ciphertext:'segredo',meta_user_id:'123',assets:{pages:[]}});expect(c).not.toHaveProperty('token_ciphertext');expect(c).not.toHaveProperty('meta_user_id');});
 test('usa redirect oficial único e config informado',()=>{expect(REDIRECT).toBe('https://clicaepedefree.lovable.app/oauth/meta/return');expect(CONFIG_ID).toBe('1223324736817761');});
 test('preserva orçamento em centavos e vincula UTM ao job',()=>{const input=campaignInput(draft,'pizzaria','job-1','344');expect(input.budget).toBe(2000);expect(input.link).toBe('https://clicaepedefree.lovable.app/cardapio/pizzaria?utm_source=meta&utm_medium=paid_social&utm_campaign=job-1');expect(input.targeting.geo_locations.cities[0].key).toBe('344');});
 test('recusa vendas sem pixel validado',()=>{expect(()=>campaignInput({...draft,objective:'OUTCOME_SALES'},'loja','job','1')).toThrow();});
 test('recusa orçamento, duração e idade inválidos',()=>{for(const invalid of [{daily_budget_cents:599},{daily_budget_cents:600.5},{duration_days:91},{targeting:{...draft.targeting,radius_km:5}},{targeting:{...draft.targeting,age_min:66}}])expect(()=>campaignInput({...draft,...invalid},'loja','job','1')).toThrow();});
 test('não permite ativar uma criação parcial',()=>{expect(()=>requireActivation({campaign:'1'})).toThrow();expect(()=>requireActivation({campaign:'1',adset:'2',creative:'3',ad:'4'})).not.toThrow();});
 test('cache de resultados dura somente quinze minutos',()=>{const now=Date.parse('2026-12-23T12:00:00Z');expect(freshCache({fetched_at:'2026-12-23T11:46:00Z'},now)).toBe(true);expect(freshCache({fetched_at:'2026-12-23T11:45:00Z'},now)).toBe(false);});
});
