import type { BizItem } from './slices/biz';
import type { TermState } from './slices/term';
import type { UserItem } from './slices/users';
import type { CampaignItem } from './slices/campaigns';
import type { TaskItem } from './slices/tasks';
import type { QueueMsg } from './slices/inbox';
import type { AutoState } from './slices/auto';
import type { Conn } from './slices/conn';
import type { AdminState } from './slices/admin';
import type { TallerState } from './slices/taller';
import type { AiKeys } from './slices/aiKeys';
import type { SmspoolState } from './slices/smspool';
import type { AwsState } from './slices/aws';
import type { RadarState } from './slices/radar';
import type { ScannersState } from './slices/scanners';
import type { BotsState } from './slices/bots';
import type { PipeApproval } from './slices/pipeApprovals';
import type { SmmState } from './slices/misc';
import type { ProspectItem } from './slices/prospectos';

export interface AppStateShape {
view?: string;
biz?: BizItem[];
prospectos?: ProspectItem[];
auto?: AutoState;
term?: TermState;
auth?: { loggedIn?: boolean; userId?: string | null; [k: string]: unknown };
users?: UserItem[];

aiKeys?: AiKeys;
conn?: Conn;
admin?: AdminState;
smm?: SmmState;
smspool?: SmspoolState;
aws?: AwsState;
radar?: RadarState;
scanners?: ScannersState;
taller?: TallerState;
bots?: BotsState;
campaigns?: CampaignItem[];
tasks?: TaskItem[];
outbox?: QueueMsg[];
inbox?: QueueMsg[];
pipeApprovals?: PipeApproval[];

  [k: string]: unknown;
}

export type StateHint = Record<string, unknown> | { path: string; value: unknown } | undefined;
export type Listener = (state: AppStateShape, hint?: StateHint) => void;
export type Unsubscribe = () => void;

export type AipRow = Array<string | number> & {
id?: string;
providerKey?: string;
company?: string;
label?: string;
inputPerM?: number;
outputPerM?: number;
keyHint?: string;
tier?: string;
};

export interface StoreAdapter {
readonly kind: 'local';
getState(): AppStateShape;
get(path: string, fallback?: unknown): unknown;
patch(partial: Partial<AppStateShape>): AppStateShape;
update(path: string, value: unknown): AppStateShape;
subscribe(fn: Listener): Unsubscribe;

persist(): void;
persistDebounced(): void;
persistKeys(): void;
load(): void;
}

export interface AuthInfo {
loggedIn: boolean;
userId: string | null;
}

export interface Store extends StoreAdapter {
adapter(): StoreAdapter;
useAdapter(next: StoreAdapter): void;
auth(): AuthInfo;
}
