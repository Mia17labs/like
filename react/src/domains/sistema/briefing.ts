
import { eur as eurFmt, fmtDateEs as fmtDateEsDirect } from '../../lib/dom';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { visibleList } from '../captura/map-run';
import { potMRRTotal as potMRRTotalDirect } from '../intel/suggest';
import { stageLabel as stageLabelDirect } from './stages';
import { isHotBiz as isHotBizDirect } from './bizpred';
import { getGoal, syncGoalFromS } from '../../store/slices/goal';
import { syncBizFromS, type BizItem } from '../../store/slices/biz';

export function briefingData(): { text: string; hotN: number } {
syncBizFromS();
  const list = visibleList();
  let hot: BizItem[] = [];
  try {
hot = list.filter((b) => isHotBizDirect(b)).sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  const follow: BizItem[] = list.filter((b) => b && (b.stage === 'propuesta' || b.stage === 'reunion'));
  const weak: BizItem[] = list.filter((b) => b && (!b.phone || b.reviews == null || b.reviews < 3));
  let mrr: number | null = null;
  try {
mrr = potMRRTotalDirect(list);
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  let dateChip = '';
  let goalClosed = 0;
  let goalTarget = 0;
  try {
dateChip = (fmtDateEsDirect(new Date()) || {}).chip || '';
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  try {
syncGoalFromS();
    const g = getGoal() || {};
goalClosed = g.closed || 0;
goalTarget = g.target || 0;
  } catch (e) {
safeCatchDirect(e, 'auto');
  }
  return {
text: [
'Briefing · ' + dateChip,
'• Cartera visible: ' + list.length + ' leads · MRR potencial ' + eurFmt(mrr),
'• Calientes para proponer hoy: ' + hot.length + (hot[0] ? ' · top: ' + hot[0].name : ''),
'• Seguimientos abiertos: ' + follow.length,
'• Leads con datos incompletos: ' + weak.length + ' (usa «Enriquecer con Google»)',
'• Objetivo: ' + eurFmt(goalClosed) + ' / ' + eurFmt(goalTarget),
hot.slice(0, 5).map((b, i) => i + 1 + '. ' + b.name + ' · ' + b.city + ' · ' + stageLabelDirect(b.stage)).join('\n'),
    ].join('\n'),
hotN: hot.length };
}
