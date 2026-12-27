
import type { PhoneNumber, CountryCode } from 'libphonenumber-js/max';
import { isoDial } from './utils';

type MaxLib = typeof import('libphonenumber-js/max');
let LIB: MaxLib | undefined;
let LIB_BOOT: Promise<void> | undefined;
function libBoot(): void {
  if (LIB_BOOT) return;
  LIB_BOOT = import('libphonenumber-js/max')
    .then((m) => { LIB = m; })
    .catch(() => { LIB = undefined; });
}
libBoot();

export type PhoneKind = 'movil' | 'fijo' | 'nd';

export const PHONE_KIND_LABEL: Record<Exclude<PhoneKind, 'nd'>, string> = {
  movil: 'Móvil',
  fijo: 'Fijo',
};

function kindES(p: string): PhoneKind {
  if (p.length !== 9) return 'nd';
  if (/^[67]/.test(p)) return 'movil';
  if (/^[89]/.test(p)) {
    if (/^80|^90/.test(p)) return 'nd'; 
    return 'fijo';
  }
  return 'nd';
}

function kindIT(p: string): PhoneKind {
  if (p.length !== 10) return 'nd';
  if (/^3/.test(p)) return 'movil';
  if (/^0/.test(p)) return 'fijo';
  return 'nd';
}

function kindPT(p: string): PhoneKind {
  if (p.length !== 9) return 'nd';
  if (/^9/.test(p)) return 'movil';
  if (/^2/.test(p)) return 'fijo';
  return 'nd';
}

function kindFR(p0: string): PhoneKind {
  const p = (p0.length === 10 && p0[0] === '0') ? p0.slice(1) : p0; 
  if (p.length !== 9) return 'nd';
  if (/^[67]/.test(p)) return 'movil';
  if (/^[1-5]/.test(p)) return 'fijo';
  return 'nd'; 
}

function kindGB(p0: string): PhoneKind {
  const p = (p0.length === 11 && p0[0] === '0') ? p0.slice(1) : p0; 
  if (p.length !== 10) return 'nd';
  if (/^7/.test(p)) return 'movil';
  if (/^[12]/.test(p)) return 'fijo';
  return 'nd';
}

function kindAR(p0: string): PhoneKind {
  let p = p0;
  if (p.length > 1 && p[0] === '0') p = p.slice(1); 
  if (p[0] === '9' && (p.length === 10 || p.length === 11)) return 'movil';
  if (p.length < 8 || p.length > 12) return 'nd';
  for (let al = 2; al <= 4; al++) {
    const rest = p.slice(al);
    if (rest.length >= 8 && rest.length <= 10 && /^15/.test(rest)) return 'movil';
  }
  return 'fijo';
}

const LEGACY_BY_CC: Record<string, (p: string) => PhoneKind> = {
  ES: kindES,
  IT: kindIT,
  PT: kindPT,
  FR: kindFR,
  GB: kindGB,
  AR: kindAR,
};

function candidates(raw: string, cc: string): string[] {
  const p = String(raw || '').replace(/[^0-9]/g, '');
  const out: string[] = [];
  if (!p) return out;
  const dial = String(isoDial(cc) || '').replace(/[^0-9]/g, '');
  if (dial) {
    if (p.indexOf('00' + dial) === 0) {
      const s = p.slice(2 + dial.length);
      if (s) out.push(s, ...(s[0] === '0' && s.length > 1 ? [s.slice(1)] : []));
    } else if (p.indexOf(dial) === 0 && p.length > dial.length) {
      const s = p.slice(dial.length);
      if (s) out.push(s, ...(s[0] === '0' && s.length > 1 ? [s.slice(1)] : []));
    }
  }
  out.push(p);
  
  if (p[0] === '0' && p.length > 1) out.push(p.slice(1));
  return out;
}

function digitsOnly(raw: string | null | undefined): string {
  return String(raw || '').replace(/[^0-9]/g, '');
}

function kindOfProof(num: PhoneNumber | undefined): PhoneKind {
  if (!num || !num.isValid()) return 'nd';
  const t = num.getType();
  if (t === 'MOBILE') return 'movil';
  if (t === 'FIXED_LINE') return 'fijo';
  return 'nd';
}

function parseSoft(cand: string, cc: string): PhoneNumber | undefined {
  if (!LIB) return undefined;
  try {
    if (!cc) {
      if (cand.indexOf('+') !== 0) return undefined;
      return LIB.parsePhoneNumberFromString(cand);
    }
    if (!LIB.isSupportedCountry(cc)) return undefined;
    return LIB.parsePhoneNumberFromString(cand, CC_NAME(cc));
  } catch {
    return undefined; 
  }
}

export function phoneMetaReady(): Promise<void> {
  libBoot();
  const ready = LIB_BOOT;
  if (!ready) return Promise.resolve();
  return ready;
}

function CC_NAME(cc: string): CountryCode {
  return cc as CountryCode;
}

function resolveKind(raw: string, cc: string, digitsRaw: string): { kind: Exclude<PhoneKind, 'nd'>; cand: string; proof: PhoneNumber | undefined } | null {
  if (!digitsRaw) return null;
  const ccU = String(cc || '').toUpperCase();
  const cands = candidates(digitsRaw, ccU);

  if (ccU === 'AR') {
    for (let i = 0; i < cands.length; i++) {
      const k = LEGACY_BY_CC.AR(cands[i]);
      if (k !== 'nd') return { kind: k, cand: cands[i], proof: undefined };
    }
  }

  const rawTrim = String(raw || '').trim();
  if (/^\+/.test(rawTrim)) {
    const proof = parseSoft(rawTrim, '');
    const k = kindOfProof(proof);
    if (k !== 'nd') return { kind: k, cand: digitsRaw, proof };
  }
  if (LIB && ccU && LIB.isSupportedCountry(ccU)) {
    for (let i = 0; i < cands.length; i++) {
      const proof = parseSoft(cands[i], ccU);
      const k = kindOfProof(proof);
      if (k !== 'nd') return { kind: k, cand: cands[i], proof };
    }
  }

  const legacy = LEGACY_BY_CC[ccU];
  if (legacy && ccU !== 'AR') {
    for (let i = 0; i < cands.length; i++) {
      const k = legacy(cands[i]);
      if (k !== 'nd') return { kind: k, cand: cands[i], proof: undefined };
    }
  }
  return null;
}

export function phoneKind(raw: string | null | undefined, cc?: string | null): PhoneKind {
  const digits = digitsOnly(raw);
  if (!digits) return 'nd';
  return resolveKind(String(raw || ''), String(cc || '').toUpperCase(), digits)?.kind || 'nd';
}

export function probableMobile(raw: string | null | undefined, cc?: string | null): boolean {
  return phoneKind(raw, cc) === 'movil';
}

export function toWa164(raw: string | null | undefined, cc?: string | null): string {
  const p = digitsOnly(raw);
  if (!p) return '';
  const ccU = String(cc || '').toUpperCase();
  const dial = String(isoDial(ccU) || '').replace(/[^0-9]/g, '');
  const done = resolveKind(String(raw || ''), ccU, p);
  if (done) {
    if (ccU === 'AR') {
      const n = done.cand;
      if (done.kind === 'movil') return n[0] === '9' ? dial + n : dial + '9' + popAr15(n);
      return dial + (n[0] === '0' && n.length > 1 ? n.slice(1) : n);
    }
    if (done.proof) return done.proof.number.replace(/^\+/, '');
    return dial + (done.cand[0] === '0' && done.cand.length > 1 ? done.cand.slice(1) : done.cand);
  }
  for (const n of candidates(p, ccU)) {
    if (n.length < 6) continue;
    return dial + (n[0] === '0' && n.length > 1 ? n.slice(1) : n);
  }
  return dial + p;
}

function popAr15(n0: string): string {
  let n = n0;
  if (n.length > 1 && n[0] === '0') n = n.slice(1);
  for (let al = 2; al <= 4; al++) {
    const rest = n.slice(al);
    if (rest.length >= 8 && rest.length <= 10 && /^15/.test(rest)) return n.slice(0, al) + rest.slice(2);
  }
  return n;
}
