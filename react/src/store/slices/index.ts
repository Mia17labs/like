import { syncCampFilterFromS } from './campFilter';
import { syncAgendaTabFromS } from './agendaTab';
import { syncHubModeFromS } from './hubMode';
import { syncMarketFromS } from './market';
import { syncUiFromS } from './ui';
import { syncWorkModeFromS } from './workMode';
import { syncMapQueryFromS } from './mapQuery';
import { syncLeadsMoFromS } from './leadsMo';
import { syncProtoSelFromS } from './protoSel';
import { syncAnaSelFromS } from './anaSel';
import { syncPackBizFromS } from './packBiz';
import { syncPropBizFromS } from './propBiz';
import { syncMpickPrefsFromS } from './mpickPrefs';
import {
syncWebGenAbortFromS,
syncWebGenModeFromS,
syncWebSkillFromS,
syncWebMultiFromS,
} from './websGen';
import {
syncWebbookFromS,
syncShopFromS,
syncSvcFilterFromS,
syncCustomCitiesFromS,
} from './commerce';
import {
syncChainFromS,
syncAnaFromS,
syncAppsFromS,
syncAppsExportFromS,
} from './appstate';
import { syncBizFromS } from './biz';
import { syncAiKeysFromS } from './aiKeys';
import { syncViewHistFromS, syncSmmFromS } from './misc';
import { syncAutoFromS } from './auto';
import {
syncPipeFilterFromS,
syncMapSelectedFromS,
syncHubCacheFromS,
syncMistralQuotaFromS,
syncGeminiQuotaFromS,
} from './sysstate';
import { syncScoreFromS } from './score';
import { syncPackFromS } from './pack';
import { syncAdminFromS } from './admin';
import { syncTallerFromS } from './taller';
import { syncConnFromS } from './conn';
import { syncRadarFromS } from './radar';
import { syncServFromS } from './serv';
import { syncAwsFromS } from './aws';
import { syncCalFromS } from './cal';
import { syncDeliveryBizFromS } from './deliveryBiz';
import { syncUserNotesFromS } from './userNotes';
import { syncTeamChatFromS } from './teamChat';
import { syncGoalFromS } from './goal';
import { syncTasksFromS } from './tasks';
import { syncOutboxFromS } from './outbox';
import { syncInboxFromS } from './inbox';
import { syncAuthFromS } from './auth';
import { syncRoutingFromS } from './routing';
import { syncPipeApprovalsFromS } from './pipeApprovals';
import { syncSmspoolFromS } from './smspool';
import { syncUsersFromS } from './users';
import { syncCampaignsFromS } from './campaigns';
import { syncTermFromS } from './term';
import { syncOfferFromS } from './offer';
import { syncWFromS } from './w';
import { syncWeekFromS } from './week';
import { syncChatFromS } from './chat';
import { syncVoiceFromS } from './voice';
import { syncBotsFromS } from './bots';
import { syncScannersFromS } from './scanners';
import { syncMediaFromS } from './media';

const SYNCERS: Array<() => unknown> = [
syncCampFilterFromS,
syncAgendaTabFromS,
syncHubModeFromS,
syncMarketFromS,
syncUiFromS,
syncWorkModeFromS,
syncMapQueryFromS,
syncLeadsMoFromS,
syncProtoSelFromS,
syncAnaSelFromS,
syncPackBizFromS,
syncPropBizFromS,
syncMpickPrefsFromS,
syncWebGenAbortFromS,
syncWebGenModeFromS,
syncWebSkillFromS,
syncWebMultiFromS,
syncWebbookFromS,
syncShopFromS,
syncSvcFilterFromS,
syncCustomCitiesFromS,
syncChainFromS,
syncAnaFromS,
syncAppsFromS,
syncAppsExportFromS,
syncBizFromS,

syncAiKeysFromS,
syncSmmFromS,
syncViewHistFromS,
syncAutoFromS,
syncPipeFilterFromS,
syncMapSelectedFromS,
syncHubCacheFromS,
syncMistralQuotaFromS,
syncGeminiQuotaFromS,
syncScoreFromS,
syncPackFromS,
syncAdminFromS,
syncTallerFromS,
syncConnFromS,
syncRadarFromS,
syncCalFromS,
syncDeliveryBizFromS,
syncUserNotesFromS,
syncTeamChatFromS,
syncGoalFromS,
syncTasksFromS,
syncOutboxFromS,
syncInboxFromS,
syncAuthFromS,
syncRoutingFromS,
syncPipeApprovalsFromS,
syncSmspoolFromS,
syncUsersFromS,
syncCampaignsFromS,
syncTermFromS,
syncOfferFromS,
syncWFromS,
syncWeekFromS,
syncChatFromS,
syncVoiceFromS,
syncBotsFromS,
syncScannersFromS,
syncMediaFromS,
syncServFromS,
syncAwsFromS,
];

export function syncAllSlicesFromS(): void {
  for (const fn of SYNCERS) {
    try {
fn();
    } catch {
      /* noop: un slice nunca debe tumbar el boot */
    }
  }
}
