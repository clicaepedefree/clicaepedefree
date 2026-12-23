export const PRODUCTION = 'https://clicaepedefree.lovable.app';
export const REDIRECT = `${PRODUCTION}/oauth/meta/return`;
export const CONFIG_ID = '1223324736817761';
export const VERSION = 'v26.0';
export const fields = { campaign: 'id,name,status,effective_status', adset: 'id,name,status,effective_status,targeting,end_time,optimization_goal', ad: 'id,name,status,effective_status,creative{id,object_story_spec}' };
export function campaignInput(draft: any, slug: string, jobId: string, locationKey: string) {
  if (draft.objective !== 'OUTCOME_TRAFFIC') throw new Error('Nesta etapa, selecione Tráfego. Vendas exige medição por Pixel validada.');
  if (!Number.isInteger(draft.daily_budget_cents) || draft.daily_budget_cents < 600 || draft.daily_budget_cents > 1000000) throw new Error('Confira o orçamento diário, entre R$ 6 e R$ 10.000.');
  if (!Number.isInteger(draft.duration_days) || draft.duration_days < 1 || draft.duration_days > 90) throw new Error('A duração deve ser de 1 a 90 dias.');
  const t = draft.targeting;
  if (!t || !Number.isInteger(t.age_min) || !Number.isInteger(t.age_max) || t.age_min < 18 || t.age_max > 65 || t.age_max < t.age_min || !Number.isFinite(t.radius_km) || t.radius_km < 17 || t.radius_km > 80) throw new Error('Confira as idades e use raio entre 17 e 80 km para a cidade na Meta.');
  if (!draft.headline?.trim() || !draft.primary_text?.trim()) throw new Error('Preencha título e texto.');
  const url = new URL(`/cardapio/${encodeURIComponent(slug)}`, PRODUCTION);
  url.search = new URLSearchParams({utm_source:'meta',utm_medium:'paid_social',utm_campaign:jobId}).toString();
  return { name: `CEP-${jobId}`, link: url.toString(), budget: draft.daily_budget_cents, duration: draft.duration_days,
    targeting: { geo_locations:{cities:[{key:locationKey,radius:t.radius_km,distance_unit:'kilometer'}]},age_min:t.age_min,age_max:t.age_max,publisher_platforms:['facebook'],facebook_positions:['feed'],targeting_automation:{advantage_audience:0} } };
}
export function visibleConnection(c: any) { return c ? {connected:true, pageId:c.page_id, accountId:c.account_id,currency:c.currency,timezone:c.timezone_name, expiresAt:c.expires_at, assets:c.assets} : {connected:false}; }
export function ownedStore(store: any, userId: string) { return !!store && store.user_id === userId; }
export function freshCache(cache: any, now=Date.now()) { return !!cache && now-Date.parse(cache.fetched_at)<15*60*1000; }
export function requireActivation(steps: any) { if (!steps?.campaign || !steps?.adset || !steps?.creative || !steps?.ad) throw new Error('Conclua a criação pausada antes de ativar.'); }
export function definitiveRejection(status: number) { return status >= 400 && status < 500; }
