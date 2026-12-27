
import { phoneKind, PHONE_KIND_LABEL, type PhoneKind as Kind } from '../../lib/phone-kind';

export function PhoneKind({ phone, cc, className }: { phone: string | null | undefined; cc?: string | null; className?: string }) {
  const k: Kind = phoneKind(phone, cc);
  if (k === 'nd' || !phone) return null;
  const lbl = PHONE_KIND_LABEL[k];
  return (
    <span
      className={'pk-chip pk-chip--' + k + (className ? ' ' + className : '')}
      title="Tipo de línea calculado por el plan de numeración del país (formato del número; no verificado con el operador)"
    >
      {lbl}
    </span>
  );
}
