import { describe, expect, it } from 'vitest';
import { getAdminSnapshot } from './admin';
import { getAuthSnapshot } from './auth';
import { getAutoSnapshot } from './auto';
import { getAwsSnapshot } from './aws';
import { getBizSnapshot } from './biz';
import { getBotsSnapshot } from './bots';
import { getBugReportsSnapshot } from './bugReports';
import { getCalSnapshot } from './cal';
import { getCampaignsSnapshot } from './campaigns';
import { getChatSnapshot } from './chat';
import { getGoalSnapshot } from './goal';
import { getInboxSnapshot } from './inbox';
import { getMediaSnapshot } from './media';
import { getMpickPrefsSnapshot } from './mpickPrefs';
import { getOfferSnapshot } from './offer';
import { getOutboxSnapshot } from './outbox';
import { getPackSnapshot } from './pack';
import { getPipeApprovalsSnapshot } from './pipeApprovals';
import { getRadarSnapshot } from './radar';
import { getRoutingSnapshot } from './routing';
import { getScannersSnapshot } from './scanners';
import { getScoreSnapshot } from './score';
import { getServSnapshot } from './serv';
import { getSmspoolSnapshot } from './smspool';
import { getTallerSnapshot } from './taller';
import { getTasksSnapshot } from './tasks';
import { getTeamChatSnapshot } from './teamChat';
import { getUiSnapshot } from './ui';
import { getUsersSnapshot } from './users';
import { getVoiceSnapshot } from './voice';
import { getWSnapshot } from './w';
import { getWeekSnapshot } from './week';
import { getTermSnapshot } from './term';
import { getUserNotesSnapshot } from './userNotes';
import { getConnSnapshot } from './conn';
import { getAiKeysSnapshot } from './aiKeys';
import { getWebSkillSnapshot, getWebMultiSnapshot } from './websGen';

const SNAPS: Array<[string, () => unknown]> = [
  ['admin', getAdminSnapshot],
  ['auth', getAuthSnapshot],
  ['auto', getAutoSnapshot],
  ['aws', getAwsSnapshot],
  ['biz', getBizSnapshot],
  ['bots', getBotsSnapshot],
  ['bugReports', getBugReportsSnapshot],
  ['cal', getCalSnapshot],
  ['campaigns', getCampaignsSnapshot],
  ['chat', getChatSnapshot],
  ['goal', getGoalSnapshot],
  ['inbox', getInboxSnapshot],
  ['media', getMediaSnapshot],
  ['mpickPrefs', getMpickPrefsSnapshot],
  ['offer', getOfferSnapshot],
  ['outbox', getOutboxSnapshot],
  ['pack', getPackSnapshot],
  ['pipeApprovals', getPipeApprovalsSnapshot],
  ['radar', getRadarSnapshot],
  ['routing', getRoutingSnapshot],
  ['scanners', getScannersSnapshot],
  ['score', getScoreSnapshot],
  ['serv', getServSnapshot],
  ['smspool', getSmspoolSnapshot],
  ['taller', getTallerSnapshot],
  ['tasks', getTasksSnapshot],
  ['teamChat', getTeamChatSnapshot],
  ['ui', getUiSnapshot],
  ['users', getUsersSnapshot],
  ['voice', getVoiceSnapshot],
  ['w', getWSnapshot],
  ['week', getWeekSnapshot],
  ['term', getTermSnapshot],
  ['userNotes', getUserNotesSnapshot],
  ['conn', getConnSnapshot],
  ['aiKeys', getAiKeysSnapshot],
  ['webSkill', getWebSkillSnapshot],
  ['webMulti', getWebMultiSnapshot],
];

describe('snapshots estables', () => {
it('38 snapshots devuelven la misma referencia sin cambios', () => {
    for (const [name, fn] of SNAPS) {
expect(fn() === fn(), 'snapshot inestable: ' + name).toBe(true);
    }
  });
});
