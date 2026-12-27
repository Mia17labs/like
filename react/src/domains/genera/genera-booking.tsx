import { callExtKey } from './genera-dispatch';

export function CalcOptions({ list, empty }: { list: { id: string; label: string }[]; empty: string }): React.JSX.Element {
  if (!list.length) {
    return <option value="">{empty}</option>;
  }
  return (
    <>
{list.map((o) => (
        <option key={o.id} value={o.id}>
{o.label}
</option>
      ))}
</>
  );
}

export function QrBox({ url, data, size, cls, link }: { url: string; data: string; size: number; cls: string; link: boolean }): React.JSX.Element {
  return (
    <>
<div className="taller-qr">
<img src={url} width={size} height={size} alt="QR" />
</div>
<p className={'mono small ' + cls}>{data}</p>
{link ? (
        <a className="btn btn-mini" href={url} download="qr-mialike.png" target="_blank" rel="noopener">
Abrir / guardar QR
        </a>
      ) : null}
</>
  );
}

export interface BkAdmin {
url: string;
label: string;
}

export function BookingActs({ primary, admins, signup }: { primary: string; admins: BkAdmin[]; signup: string }): React.JSX.Element {
  return (
    <>
{primary ? (
        <button type="button" className="btn btn-primary btn-mini" onClick={() => callExtKey('bkProvOpenPrimary')}>
Open in workspace
        </button>
      ) : null}
{admins.map((a, i) => (
        <button key={i} type="button" className="btn btn-mini" data-arg={a.url} onClick={() => callExtKey('bkProvLoadUrl', a.url)}>
{a.label}
</button>
      ))}
{signup ? (
        <button type="button" className="btn btn-mini" data-arg={signup} onClick={() => callExtKey('bkProvLoadUrl', signup)}>
Sign up
        </button>
      ) : null}
</>
  );
}

export function BookingFb({ kind }: { kind: 'managed' | 'inapp' }): React.JSX.Element {
  if (kind === 'managed') {
    return (
      <>
<p>
<b>Provider workspace is open in a managed window</b>
</p>
<p className="dim">
Admins block embedding in iframes. MiaLike opens their real UI in a resizable window linked to this panel. Use <b>Expand</b> to enlarge, then paste the public booking URL below to attach.
        </p>
</>
    );
  }
  return (
    <>
<p>
<b>In-app provider window</b>
</p>
<p className="dim">
Booking admins cannot be embedded (browser security). <b>Open here</b> launches a managed workspace window. Configure on their side, then <b>Attach</b> the public URL below.
      </p>
</>
  );
}
