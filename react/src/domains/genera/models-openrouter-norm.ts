import { AIP, ApiModel, ProviderRow, safe } from './models-base';
import type { AipRow } from '../../store/types';

export function orcaCompanyMap(): Record<string, string> {
  return {
openai: 'OpenAI', 'openai-compatible': 'OpenAI', anthropic: 'Anthropic', google: 'Google',
'google-ai': 'Google', meta: 'Meta', 'meta-llama': 'Meta', mistralai: 'Mistral', mistral: 'Mistral',
qwen: 'Qwen', alibaba: 'Qwen', deepseek: 'DeepSeek', xai: 'xAI', 'x-ai': 'xAI',
cohere: 'Cohere', nvidia: 'NVIDIA', liquid: 'LiquidAI', 'liquid-ai': 'LiquidAI', perplexity: 'Perplexity',
microsoft: 'Azure', azure: 'Azure', together: 'Together', huggingface: 'HuggingFace',
nousresearch: 'Nous', 'nous-research': 'Nous', gryphe: 'Gryphe', undi95: 'Undi',
cognitivecomputations: 'Cognitive', sao10k: 'Sao10k', neversleep: 'NeverSleep',
pythia: 'EleutherAI', eleutherai: 'EleutherAI', phind: 'Phind', databricks: 'Databricks',
snowflake: 'Snowflake', ai21: 'AI21', writer: 'Writer', inflections: 'Inflection',
moonshotai: 'Moonshot', moonshot: 'Moonshot', '01-ai': '01.AI', yi: '01.AI',
thudm: 'THUDM', tencent: 'Tencent', baidu: 'Baidu', bytedance: 'ByteDance',
amazon: 'AWS', aws: 'AWS', recraft: 'Recraft', 'black-forest-labs': 'BFL',
stabilityai: 'Stability', 'stability-ai': 'Stability', midjourney: 'Midjourney',
  };
}

export function normalizeOrRawModels(models: unknown): { rows: ProviderRow[]; freeN: number } {
  const list = Array.isArray(models) ? (models as ApiModel[]) : [];
  const rows: ProviderRow[] = [];
  list.forEach(function (m: ApiModel) {
    const id = String((m && (m.id || m.name)) || '');
    if (!id) return;
    if (/embed/i.test(id) && !/chat/i.test(id)) return;
    let pin = 0, pout = 0;
    try {
      if (m.pricing) {
        const pr = m.pricing.prompt, pc = m.pricing.completion;
pin = parseFloat(String(pr ?? ''));
pout = parseFloat(String(pc ?? ''));
        if (isNaN(pin)) pin = pr === 0 || pr === '0' ? 0 : NaN;
        if (isNaN(pout)) pout = pc === 0 || pc === '0' ? 0 : NaN;
        if (isNaN(pin)) pin = 0;
        if (isNaN(pout)) pout = 0;
        if (pin > 0 && pin < 0.01) pin = pin * 1e6;
        if (pout > 0 && pout < 0.01) pout = pout * 1e6;
      }
    } catch (e) {
safe(e, 'models-sync');
    }
    const free = /:free$/i.test(id)
|| /\bfree\b/i.test(String((m && m.name) || ''))
|| (m.pricing != null && pin === 0 && pout === 0)
|| (m.architecture && m.architecture.modality === 'text->text' && m.pricing && String(m.pricing.prompt) === '0');
    const label = String((m && m.name) || id) + (free ? ' · FREE' : '');
    let company = 'OpenRouter';
    try {
      const pref = String(id).split('/')[0].toLowerCase();
      const cmap: Record<string, string> = orcaCompanyMap();
      if (cmap[pref]) company = cmap[pref];
    } catch (eC) {
safe(eC, 'models-sync');
    }
rows.push({ id: id, providerKey: 'openrouter', company: company, label: label, inputPerM: pin, outputPerM: pout, keyHint: 'sk-or-…', tier: free ? 'free' : 'paid' });
  });
  const freeN = rows.filter(function (r: ProviderRow) {
    return r.tier === 'free';
  }).length;
  return { rows, freeN };
}

export function replaceProviderAip(providerKey: string, rows: ProviderRow[]): void {

  try {

    for (let i = AIP.length - 1; i >= 0; i--) {
      if (AIP[i][1] === providerKey) AIP.splice(i, 1);
    }
rows.forEach(function (o: ProviderRow) {
AIP.push([o.id, o.providerKey, o.company, o.label, o.inputPerM, o.outputPerM, o.keyHint, o.tier] as AipRow);
    });
  } catch (e) {
safe(e, 'models-sync');
  }
}
