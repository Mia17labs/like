
import type { BizItem } from '../../store/slices/biz';
import { BizThumb } from '../captura/bizthumb';
import { bizPhotoName } from '../captura/place-photo';
import { initials } from './bandeja-model';

export function BizHero({ b }: { b: BizItem }): React.JSX.Element {
  const photos = Array.isArray(b.photos) ? b.photos.slice(0, 4) : [];
  const hasPhoto = !!bizPhotoName(b);
  const place = [b.sector, b.city].filter(Boolean).join(' · ');
  const reach = [b.phone ? 'Teléfono' : '', b.email ? 'Email' : '', b.website || b.websiteUri ? 'Web' : ''].filter(Boolean);
  return (
    <div className={'bh' + (hasPhoto ? ' has-photo' : '')}>
      <div className="bh-main">
        <span className="bh-mono" aria-hidden="true">{initials(String(b.name || ''))}</span>
        {hasPhoto ? <BizThumb biz={b} width={640} className="bh-photo" /> : null}
      </div>
      {photos.length > 1 ? (
        <div className="bh-strip" aria-hidden="true">
          {photos.slice(1).map((p, i) => (
            <BizThumb key={i} biz={{ photos: [p] }} width={240} className="bh-mini" />
          ))}
        </div>
      ) : null}
      <div className="bh-info">
        <b className="bh-name">{b.name}</b>
        {place ? <span className="bh-place">{place}</span> : null}
        <span className="bh-facts">
          {b.rating != null ? <span><span className="bh-star" aria-hidden="true">★</span> {b.rating}{b.reviews != null ? ' · ' + b.reviews + ' reseñas' : ''}</span> : null}
          <span>{reach.length ? 'Contacto: ' + reach.join(', ') : 'Sin teléfono, email ni web en la ficha'}</span>
        </span>
      </div>
    </div>
  );
}
