import { useEffect, useState } from 'react';

const DIAS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function pad(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);
  return now;
}

function dowShort(d: Date): string {
  try {
    const wd = d.toLocaleDateString('es-ES', { weekday: 'short' });
    return (wd || '').replace('.', '').replace(/^\w/, (c) => c.toUpperCase());
  } catch {
    return DIAS_ES[d.getDay()] ? DIAS_ES[d.getDay()].slice(0, 3) : '';
  }
}

function dateChip(d: Date): string {
  const f = DIAS_ES[d.getDay()] + ' ' + d.getDate() + ' · ' + MESES_ES[d.getMonth()] + ' ' + d.getFullYear();
  return f || '—';
}

function dateFull(d: Date): string {
  return DIAS_ES[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES_ES[d.getMonth()] + ' de ' + d.getFullYear();
}

export function ClockDigits(): React.JSX.Element {
  const now = useNow();
  const h = pad(now.getHours()), m = pad(now.getMinutes()), s = pad(now.getSeconds());
  return (
    <>
<span className="fx-unit"><span className="fx-d" data-u="h">{h}</span><em>H</em></span>
<span className="fx-colon fx-colon-blink" aria-hidden="true"></span>
<span className="fx-unit"><span className="fx-d" data-u="m">{m}</span><em>M</em></span>
<span className="fx-colon fx-colon-blink" aria-hidden="true"></span>
<span className="fx-unit fx-unit-sec"><span className="fx-d fx-sec" data-u="s">{s}</span><em>S</em></span>
</>
  );
}

export function DateChips(): React.JSX.Element {
  const now = useNow();
  return (
    <>
<span className="fx-clock-dow" id="topDowChip">{dowShort(now)}</span>
<span className="fx-clock-day" id="topDateChip">{dateChip(now)}</span>
</>
  );
}

export function FootDate(): React.JSX.Element {
  const now = useNow();
  const h = pad(now.getHours()), m = pad(now.getMinutes());
  return (
    <span id="sideFootDate">{dateFull(now) + ' · ' + h + ':' + m}</span>
  );
}
