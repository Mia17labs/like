import { safeCatch } from './lib/utils';

export function fixA11yFormLabels() {
    try {
        let n = 0;
document.querySelectorAll('label').forEach(function (lab: Element) {
            if (lab.getAttribute('for'))
                return;
            if (lab.querySelector('input,select,textarea'))
                return;
            let field: HTMLElement | null = null;
            const pf = lab.closest('.prop-field, .chk, .api-panel, .conn-card, .card-pad, form, .login-field, .prop-grid, .claude-composer-wrap');
            if (pf) {
                const list = pf.querySelectorAll('input:not([type="hidden"]),select,textarea');
                for (let i = 0; i < list.length; i++) {
                    if (!lab.contains(list[i])) {
field = list[i] as HTMLElement | null;
                        break;
                    }
                }
            }
            if (!field) {
                let el = lab.nextElementSibling as HTMLElement | null;
                while (el) {
                    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && (el as HTMLInputElement).type !== 'hidden') {
field = el;
                        break;
                    }
                    if (el.querySelector) {
                        const inner = el.querySelector('input:not([type="hidden"]),select,textarea');
                        if (inner) {
field = inner as HTMLElement | null;
                            break;
                        }
                    }
el = el.nextElementSibling as HTMLElement | null;
                }
            }
            if (!field)
                return;
            if (!field.id) {
field.id = 'mia-fld-' + ((field as HTMLInputElement).name || field.getAttribute('type') || 'x') + '-' + (++n) + '-' + Math.random().toString(36).slice(2, 6);
            }
lab.setAttribute('for', field.id);
        });
    }
    catch (e) {
safeCatch(e, "main");
    }
}
