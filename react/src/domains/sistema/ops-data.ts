import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';

export interface BizOpsExtra {
hasBooking?: boolean;
delivery?: { done?: Record<string, boolean>; note?: string };
}

export function bizList(): BizItem[] {
syncBizFromS();
  const b = getBiz();
  return Array.isArray(b) ? b : [];
}

export function ensureBizOpsData(b?: (BizItem & BizOpsExtra) | null): void {
  if (!b) return;
  if (b.nextFollowAt == null) b.nextFollowAt = 0;
  if (b.followNote == null) b.followNote = '';
  if (b.hasBooking == null) b.hasBooking = false;
  if (!b.delivery) b.delivery = { done: {}, note: '' };
}

export function followsDueData(now?: number): BizItem[] {
  const t = now == null ? Date.now() : now;
  return bizList().filter((b) => {
ensureBizOpsData(b);
    const nf = b.nextFollowAt || 0;
    return nf > 0 && nf <= t && b.stage !== 'ganado' && b.stage !== 'perdido';
  }).sort((a, c) => (a.nextFollowAt || 0) - (c.nextFollowAt || 0));
}

export function followsUpcomingData(hours?: number, now?: number): BizItem[] {
  const t = now == null ? Date.now() : now;
  const lim = t + (hours || 48) * 3600000;
  return bizList().filter((b) => {
ensureBizOpsData(b);
    const nf = b.nextFollowAt || 0;
    return nf > t && nf <= lim && b.stage !== 'ganado' && b.stage !== 'perdido';
  }).sort((a, c) => (a.nextFollowAt || 0) - (c.nextFollowAt || 0));
}
