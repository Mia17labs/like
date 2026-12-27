
import { useCallback, useState } from 'react';
import { placePhotoDirect, placePhotoProxied } from './place-photo';

export function PhotoImg({ name, w, alt, className }: { name: string; w: number; alt?: string; className?: string }): React.JSX.Element {
  const direct = placePhotoDirect(name, w);
  const [res, setRes] = useState<{ key: string; src: string }>({ key: '', src: '' });
  const [shown, setShown] = useState('');
  const [broken, setBroken] = useState('');
  const key = name + '|' + w;
  const watch = useCallback((el: HTMLSpanElement | null) => {
    if (!el || !name || direct) return;
    let alive = true;
    const load = (): void => {
      void placePhotoProxied(name, w).then((src) => {
        if (alive) setRes({ key: name + '|' + w, src });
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
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [name, w, direct]);
  const src = direct || (res.key === key ? res.src : '');
  const failed = (!direct && res.key === key && !res.src) || (!!src && broken === src);
  const cls = 'ph' + (src && shown === src ? ' is-loaded' : '') + (failed ? ' is-failed' : '') + (className ? ' ' + className : '');
  return (
    <span ref={watch} className={cls}>
      {src && !failed ? <img src={src} alt={alt || ''} loading="lazy" decoding="async" onLoad={() => setShown(src)} onError={() => setBroken(src)} /> : null}
      {failed ? <span className="ph-fail">Foto no disponible</span> : null}
    </span>
  );
}
