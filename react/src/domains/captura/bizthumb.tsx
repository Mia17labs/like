
import { useCallback, useState } from 'react';
import { bizPhotoName, placePhotoDirect, placePhotoProxied } from './place-photo';

const THUMB_W = 160;

export function BizThumb({ biz, className, width }: { biz?: { photos?: unknown; name?: unknown } | null; className?: string; width?: number }): React.JSX.Element | null {
  const name = bizPhotoName(biz);
  const w = width || THUMB_W;
  const direct = placePhotoDirect(name, w);
  const [proxied, setProxied] = useState<{ name: string; src: string }>({ name: '', src: '' });
  const watch = useCallback((el: HTMLSpanElement | null) => {
    if (!el || !name || direct) return;
    let alive = true;
    const load = (): void => {
      void placePhotoProxied(name, w).then((src) => {
        if (alive) setProxied({ name, src });
      });
    };
    if (typeof IntersectionObserver === 'undefined') {
      load();
      return () => {
        alive = false;
      };
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        io.disconnect();
        load();
      }
    }, { rootMargin: '160px' });
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [name, direct, w]);

  if (!name) return null;
  
  if (!direct && proxied.name === name && !proxied.src) return null;
  const src = direct || (proxied.name === name ? proxied.src : '');
  return (
    <span ref={watch} className={'biz-thumb' + (className ? ' ' + className : '')} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" decoding="async" data-hide-on-error /> : null}
    </span>
  );
}
