import { freezeRow } from '../domains/comercial/svcatalog';

import type { AipRow } from '../store/types';

const AIP_SEED = [
    { id: 'puter-auto', providerKey: 'puter', company: 'Puter · Recomendados', label: 'Puter · Auto (elige el mejor)', inputPerM: 0, outputPerM: 0, keyHint: '—', tier: 'free' }
];

interface AipStoredRow {
id: string; providerKey: string; company: string; label: string;
inputPerM: number; outputPerM: number; keyHint: string; tier: string | null;
}
interface SmmStoredRow {
id: string; platform: string; metric: string; costMin: number; costMax: number;
}
export type AipRowStored = (string | number | null)[] & AipStoredRow;
type SmmRowStored = (string | number | null)[] & SmmStoredRow;
export const SMM: SmmRowStored[] = [];
export const AIP: AipRowStored[] = AIP_SEED.map(function (o) {
    return freezeRow(o, [o.id, o.providerKey, o.company, o.label, o.inputPerM, o.outputPerM, o.keyHint, o.tier]);
});
export function aipById(id: string) {
    return AIP.find(function (p) { return p.id === id || p[0] === id; }) || null;
}

interface BkProvider { name: string; hint: string; desc: string; domain: string; ico: string; admin: { label: string; url: string }[]; signup: string; placeholder: string; }
export const BK_PROVIDERS: Record<string, BkProvider> = {
standalone: { name: 'Standalone', hint: 'Generate HTML in MiaLike', desc: 'No third-party account. Site with form, simple calendar CTA and optional WhatsApp.', domain: 'w3.org', ico: 'ST', admin: [], signup: '', placeholder: '—' },
calendly: { name: 'Calendly', hint: 'calendly.com', desc: 'Create event types in Calendly, copy the public scheduling link, paste it below. MiaLike embeds that link on the client site.', domain: 'calendly.com', ico: '', admin: [{ label: 'Open Calendly', url: 'https://calendly.com/app' }, { label: 'Event types', url: 'https://calendly.com/event_types/user/me' }, { label: 'Sign up', url: 'https://calendly.com/signup' }], signup: 'https://calendly.com/signup', placeholder: 'https://calendly.com/your-name/30min' },
calcom: { name: 'Cal.com', hint: 'cal.com', desc: 'Open-source scheduling. Cloud or self-hosted. Create an event and paste the public cal.com link.', domain: 'cal.com', ico: '', admin: [{ label: 'Open Cal.com', url: 'https://app.cal.com' }, { label: 'Event types', url: 'https://app.cal.com/event-types' }, { label: 'Sign up', url: 'https://cal.com/signup' }], signup: 'https://cal.com/signup', placeholder: 'https://cal.com/your-name/30min' },
simplybook: { name: 'SimplyBook.me', hint: 'simplybook.me', desc: 'Full booking system for services. Configure in SimplyBook admin, paste the booking page URL.', domain: 'simplybook.me', ico: 'SB', admin: [{ label: 'Admin', url: 'https://simplybook.me/en/login' }, { label: 'Sign up', url: 'https://simplybook.me/en/signup' }], signup: 'https://simplybook.me/en/signup', placeholder: 'https://your-company.simplybook.me' },
acuity: { name: 'Acuity Scheduling', hint: 'Squarespace', desc: 'Squarespace Scheduling (Acuity). Manage availability in their UI; paste the scheduling page URL.', domain: 'acuityscheduling.com', ico: 'Aq', admin: [{ label: 'Acuity admin', url: 'https://secure.acuityscheduling.com/login.php' }, { label: 'Sign up', url: 'https://acuityscheduling.com' }], signup: 'https://acuityscheduling.com', placeholder: 'https://app.acuityscheduling.com/schedule.php?owner=…' },
booksy: { name: 'Booksy', hint: 'Beauty · barbers', desc: 'Strong for hair and beauty. Partners use the Booksy business app; clients book via your Booksy profile link.', domain: 'booksy.com', ico: 'By', admin: [{ label: 'Business login', url: 'https://biz.booksy.com' }, { label: 'For business', url: 'https://biz.booksy.com/en-gb' }], signup: 'https://biz.booksy.com/en-gb', placeholder: 'https://booksy.com/…' },
fresha: { name: 'Fresha', hint: 'Salon & spa', desc: 'Marketplace + booking for salons. Open Fresha partners, copy your public booking URL.', domain: 'fresha.com', ico: 'Fr', admin: [{ label: 'Partners', url: 'https://partners.fresha.com' }, { label: 'Fresha', url: 'https://www.fresha.com' }], signup: 'https://www.fresha.com/for-business', placeholder: 'https://www.fresha.com/a/…' },
setmore: { name: 'Setmore', hint: 'Free tier', desc: 'Calendar booking with free plan. Create services in Setmore and paste the booking page link.', domain: 'setmore.com', ico: 'Sm', admin: [{ label: 'Open Setmore', url: 'https://my.setmore.com' }, { label: 'Sign up', url: 'https://www.setmore.com' }], signup: 'https://www.setmore.com', placeholder: 'https://yourname.setmore.com' },
tidycal: { name: 'TidyCal', hint: 'AppSumo-style', desc: 'Simple paid scheduling pages. Create types in TidyCal and paste the public link.', domain: 'tidycal.com', ico: 'Tc', admin: [{ label: 'Open TidyCal', url: 'https://tidycal.com/dashboard' }, { label: 'Sign up', url: 'https://tidycal.com' }], signup: 'https://tidycal.com', placeholder: 'https://tidycal.com/your-name' },
google: { name: 'Google Appointments', hint: 'Calendar', desc: 'Google Calendar appointment schedules. Create a schedule in Google Calendar, share the booking page link.', domain: 'calendar.google.com', ico: '', admin: [{ label: 'Google Calendar', url: 'https://calendar.google.com' }, { label: 'Help', url: 'https://support.google.com/calendar/answer/10729749' }], signup: 'https://calendar.google.com', placeholder: 'https://calendar.google.com/calendar/appointments/…' },
msbookings: { name: 'Microsoft Bookings', hint: 'Microsoft 365', desc: 'Bookings admin for teams on Microsoft 365. Paste the public booking page URL from Bookings.', domain: 'bookings.microsoft.com', ico: '', admin: [{ label: 'Bookings admin', url: 'https://outlook.office.com/bookings/homepage' }, { label: 'Microsoft 365', url: 'https://www.microsoft.com/microsoft-365/business' }], signup: 'https://outlook.office.com/bookings/homepage', placeholder: 'https://outlook.office.com/book/…' },
whatsapp: { name: 'WhatsApp', hint: 'Direct chat', desc: 'No calendar SaaS. Clients book by chatting on WhatsApp. Ideal for small local businesses.', domain: 'whatsapp.com', ico: '', admin: [{ label: 'WhatsApp Web', url: 'https://web.whatsapp.com' }, { label: 'Business app', url: 'https://www.whatsapp.com/business' }], signup: '', placeholder: '—' }
};
export interface SmmUpsertRow {
id?: string | number;
platform?: string;
category?: string;
metric?: string;
name?: string;
service?: string;
costMin?: number;
costMax?: number;
rate?: number;
}

export function setSmmFromApi(list: SmmUpsertRow[]) {
SMM.length = 0;
    (list || []).forEach(function (o: SmmUpsertRow) {
        const row = freezeRow({
id: String(o.id),
platform: o.platform || o.category || 'SMM',
metric: o.metric || o.name || o.service || String(o.id),
costMin: o.costMin != null ? o.costMin : (o.rate != null ? o.rate : 0),
costMax: o.costMax != null ? o.costMax : (o.rate != null ? o.rate : 0)
        }, [
String(o.id),
o.platform || o.category || 'SMM',
o.metric || o.name || o.service || String(o.id),
o.costMin != null ? o.costMin : (o.rate != null ? o.rate : 0),
o.costMax != null ? o.costMax : (o.rate != null ? o.rate : 0)
        ]);
SMM.push(row);
    });
    return SMM.length;
}
export function seedAip(rows: AipRow[]): void {
AIP.length = 0;
    for (const r of rows) AIP.push(r as unknown as AipRowStored);
}

export {};
