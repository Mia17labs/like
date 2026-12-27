import type { useConn } from '../../store/slices/conn';
import type { useAws } from '../../store/slices/aws';
import { memo } from 'react';
import { useBodyFlag } from '../../store/slices/bodyFlags';
import { SES_CADUCADA_FLAG } from '../../lib/ai-edge';

export interface ConnSecProps {
aiT: (id: string) => string;
aiC: (id: string) => string;
gateHidden: (id: string) => boolean;
onHidden: (id: string) => boolean;
openPanel: (id: string) => void;
closePanel: (id?: string) => void;
savePanel: (id: string) => void;
disconnectPanel: (id: string) => void;
d: Record<string, string>;
setD: (key: string) => (e: { target: { value: string } }) => void;
conn: ReturnType<typeof useConn>;
aws: ReturnType<typeof useAws>;
openIds: string[];
}

export const ConnStatePill = memo(function ConnStatePill({ id, on }: { id: string; on: boolean }): React.JSX.Element {
  
  const caducada = useBodyFlag(SES_CADUCADA_FLAG);
  return (
    <span className={'conn-state key-status ' + (on ? 'ok' : 'no')} data-api={id}>
{on ? 'Activado' : caducada ? 'Sesión caducada' : 'Desactivado'}
</span>
  );
});
