import { esc } from '../../lib/dom';
import { removeSelfOf } from './genera-dispatch';

export interface BotRule {
id?: number;
trigger?: string;
action?: string;
value?: string;
}

export function botsRuleHtml(r: BotRule): string {
  return (
'<div class="bot-rule"><input class="input" data-r="trigger" placeholder="Si el cliente dice…" value="' + esc(r.trigger || '') + '">' +
'<select class="input" data-r="action"><option value="reply"' + (r.action === 'reply' ? ' selected' : '') + '>Responder</option>' +
'<option value="escalate"' + (r.action === 'escalate' ? ' selected' : '') + '>Escalar humano</option>' +
'<option value="tag"' + (r.action === 'tag' ? ' selected' : '') + '>Etiquetar lead</option></select>' +
'<input class="input" data-r="value" placeholder="Respuesta o etiqueta" value="' + esc(r.value || '') + '">' +
'<button type="button" class="btn btn-mini" data-act="removeSelf" aria-label="Quitar">✕</button></div>'
  );
}

export function BotRules({ rules }: { rules: BotRule[] }): React.JSX.Element {
  if (!rules.length) return <></>;
  return (
    <>
{rules.map((r, i) => (
        <div key={i} className="bot-rule">
<input className="input" data-r="trigger" placeholder="Si el cliente dice…" defaultValue={r.trigger || ''} />
<select className="input" data-r="action" defaultValue={r.action}>
<option value="reply">Responder</option>
<option value="escalate">Escalar humano</option>
<option value="tag">Etiquetar lead</option>
</select>
<input className="input" data-r="value" placeholder="Respuesta o etiqueta" defaultValue={r.value || ''} />
<button type="button" className="btn btn-mini" aria-label="Quitar" onClick={(e) => removeSelfOf(e.currentTarget as Element)}>
✕
          </button>
</div>
      ))}
</>
  );
}

export interface TestMsg {
role?: string;
text?: string;
}

export function BotTest({ msgs, welcome }: { msgs: TestMsg[]; welcome: string | null }): React.JSX.Element {
  if (!msgs.length) {
    if (welcome == null) return <></>;
    return (
      <div className="bot-bubble bot">
<span>{welcome || 'Hola'}</span>
</div>
    );
  }
  return (
    <>
{msgs.map((m, i) => (
        <div key={i} className={'bot-bubble ' + (m.role === 'user' ? 'user' : 'bot')}>
<span>{m.text}</span>
</div>
      ))}
</>
  );
}

export interface BotItem {
id: string;
name: string;
sector: string;
status: string;
active: boolean;
}

export function BotsList({ list }: { list: BotItem[] }): React.JSX.Element {
  if (!list.length) {
    return <p className="empty u-pad12">Sin bots todavía</p>;
  }
  return (
    <>
{list.map((b) => {
        const st = b.status === 'live' ? 'live' : b.status === 'paused' ? 'paused' : 'draft';
        return (
          <button key={b.id} type="button" className={'bots-list-item' + (b.active ? ' on' : '')} data-act="botsSelect" data-arg={b.id}>
<span className="bots-list-name">{b.name}</span>
<span className="bots-list-meta">{b.sector || '—'}</span>
<span className={'bots-st bots-st-' + st}>{st}</span>
</button>
        );
      })}
</>
  );
}
