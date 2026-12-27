import { getBrandRecord, getBrandIcon, logoFallbackDataUri } from './brands';
import { memo, useEffect, useState } from 'react';
import { probeFavicon } from '../io/assets';

import { safeSrc } from '../../lib/dom';
const DS_JSX: Record<string, React.JSX.Element> = {
star: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.9 7.2 18l.9-5.4L4.2 8.7l5.4-.8L12 3z"/></svg>),
msg: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.9-5.7A8 8 0 1 1 21 12z"/></svg>),
clock: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>),
post: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/></svg>),
menu: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 7h16M4 12h16M4 17h10"/></svg>),
map: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 4l6 2 5-2v16l-5 2-6-2-5 2V6l5-2z"/><path d="M9 4v16M15 6v16"/></svg>),
cam: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>),
cal: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>),
ads: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M3 11v2a9 9 0 0 0 18 0v-2"/><path d="M12 3a5 5 0 0 1 5 5v3H7V8a5 5 0 0 1 5-5z"/></svg>),
phone: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>),
check: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>),
doc: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>),
};
const SKILL_JSX: Record<string, React.JSX.Element> = {
copy: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>),
web: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>),
map: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M9 4l6 2 5-2v16l-5 2-6-2-5 2V6l5-2z"/><path d="M9 4v16M15 6v16"/></svg>),
ads: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 12v2a8 8 0 0 0 16 0v-2"/><path d="M12 4a4 4 0 0 1 4 4v3H8V8a4 4 0 0 1 4-4z"/></svg>),
shield: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/></svg>),
chart: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 19V5M4 19h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/></svg>),
bot: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="5" y="8" width="14" height="10" rx="2"/><path d="M12 4v4M9 18v2M15 18v2M9 13h.01M15 13h.01"/></svg>),
};
const BRAND_JSX: Record<string, React.JSX.Element> = {
pollinations: (<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M8 12c2-4 6-4 8 0-2 4-6 4-8 0z"/><circle cx="12" cy="12" r="2"/></svg>),
huggingface: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a5 5 0 015 5v1.1A4.5 4.5 0 0120 12.5V14a4 4 0 01-1.2 2.9A5 5 0 0112 22a5 5 0 01-6.8-5.1A4 4 0 014 14v-1.5A4.5 4.5 0 017 8.1V7a5 5 0 015-5zm-3.2 9.8a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zm6.4 0a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM9.5 16.2c.7.7 1.6 1 2.5 1s1.8-.3 2.5-1"/></svg>),
stability: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6 6 1-4.5 4.2L18 20l-6-3.2L6 20l1.5-6.8L3 9l6-1 3-6z"/></svg>),
fal: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4V6zm0 5h12v2H4v-2zm0 5h16v2H4v-2z"/></svg>),
elevenlabs: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 8h2v8H4V8zm4-3h2v14H8V5zm4 5h2v4h-2v-4zm4-2h2v8h-2V8zm4 3h2v2h-2v-2z"/></svg>),
midjourney: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>),
mistral: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h4v4H3V6zm5 0h4v4H8V6zm5 0h4v4h-4V6zm5 0h3v4h-3V6zM3 11h4v4H3v-4zm14 0h4v4h-4v-4zM3 16h4v4H3v-4zm5 0h4v4H8v-4zm5 0h4v4h-4v-4zm5 0h3v4h-3v-4z"/></svg>),
deepseek: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.4 0-8 2.7-8 6v6c0 3.3 3.6 6 8 6s8-2.7 8-6V9c0-3.3-3.6-6-8-6zm0 2c3.3 0 6 1.8 6 4s-2.7 4-6 4-6-1.8-6-4 2.7-4 6-4z"/></svg>),
qwen: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 14.9V19h-2v-2.1A6 6 0 016.1 11H4V9h2.1A6 6 0 0111 4.1V2h2v2.1A6 6 0 0117.9 9H20v2h-2.1A6 6 0 0113 16.9z"/></svg>),
google: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 11.5v2.9h6.1c-.3 1.5-1.9 4.3-6.1 4.3A6.7 6.7 0 115.3 12 6.7 6.7 0 0112 5.3c1.9 0 3.2.8 3.9 1.5l2.1-2A9.4 9.4 0 0012 2.5 9.5 9.5 0 1021.5 12c0 .6-.1 1.2-.2 1.7L12 11.5z"/></svg>),
anthropic: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.8 4h-3.6L4 20h3.2l1.3-3.4h6.9L16.7 20H20L13.8 4zm-1.1 9.4H9.3L11.5 8l1.2 5.4z"/></svg>),
xai: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4l7.2 8.4L4.3 20h3.1l5-5.8L17.5 20H20l-7.4-8.7L19.6 4h-3.1l-4.7 5.5L7.2 4H4z"/></svg>),
meta: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.1 7.2c-1.6 0-2.9 1.4-3.8 3.1-.8-1.7-2-3.1-3.5-3.1C2.5 7.2 1 9.8 1 13.6 1 18 3.3 21 5.8 21c1.4 0 2.5-1 3.5-2.6.3-.5.6-1.1.9-1.7.3.6.6 1.2.9 1.7 1 1.6 2.1 2.6 3.5 2.6 2.5 0 4.8-3 4.8-7.4 0-3.8-1.5-6.4-3.8-6.4-1.5 0-2.7 1.4-3.5 3.1-.9-1.7-2.2-3.1-3.8-3.1zm-6 2.2c.6 0 1.4 1.1 2 2.7.5 1.3.8 2.8.8 4 0 2.1-.7 3.4-1.8 3.4-1.4 0-2.6-2.1-2.6-5.2 0-2.4.7-4.9 1.6-4.9zm9.8 0c.9 0 1.6 2.5 1.6 4.9 0 3.1-1.2 5.2-2.6 5.2-1.1 0-1.8-1.3-1.8-3.4 0-1.2.3-2.7.8-4 .6-1.6 1.4-2.7 2-2.7z"/></svg>),
openai: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.3 10.1a5.4 5.4 0 0 0-.6-5.1 5.5 5.5 0 0 0-5.9-2.3A5.5 5.5 0 0 0 6.4 1a5.5 5.5 0 0 0-3.7 7.1A5.4 5.4 0 0 0 1.7 14a5.5 5.5 0 0 0 5.9 2.3A5.5 5.5 0 0 0 17.6 23a5.5 5.5 0 0 0 3.7-7.1 5.5 5.5 0 0 0 1-5.8zM12 20.3a3.9 3.9 0 0 1-2.5-.9l.1-.1 4.1-2.4a.3.3 0 0 0 .2-.3v-5.7l1.7 1v4.8a3.9 3.9 0 0 1-3.6 3.6zm-8.3-3.5a3.9 3.9 0 0 1-.5-2.6l.1.1 4.1 2.4c.1 0 .2 0 .3 0l5-2.9v1.9L8.5 18a3.9 3.9 0 0 1-4.8-1.2zM4.4 7a3.9 3.9 0 0 1 2-1.7v5.1c0 .1 0 .2-.1.3L6.2 13 4.5 12V7.2L4.4 7zm12.9 2.9v-1.9L21.4 6c1.5 1.7 1.4 4.3-.2 5.8l-.1-.1-4.1-2.4a.3.3 0 0 1-.1-.3l.4-.1zm1.7-4.1l-.1.1-4.1 2.4a.3.3 0 0 1-.3 0l-5-2.9V3.5L13.5 2a3.9 3.9 0 0 1 5.5 3.8zM8.3 13.7l-1.7-1V8a.3.3 0 0 1 .1-.3L12 5.1v1.9l-3.5 2c-.1 0-.2.1-.2.3v4.4zm1.1-7L13.5 4l4.2 2.4v4.8L13.5 13l-4.1-2.4V6.7z"/></svg>),
orcarouter: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 12c4-8 12-8 16 0-4 8-12 8-16 0z"/><circle cx="12" cy="12" r="2.5"/></svg>),
openrouter: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>),
puter: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8M12 18v4"/></svg>),
cohere: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>),
perplexity: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 3v18M5 8h14M5 16h14"/></svg>),
together: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="8" cy="12" r="4"/><circle cx="16" cy="12" r="4"/></svg>),
bedrock: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 18h16L12 4 4 18z"/></svg>),
};

export function DsIcon({ name }: { name: string }): React.JSX.Element | null {
  return DS_JSX[name] || null;
}

export function SkillIcon({ name }: { name: string }): React.JSX.Element | null {
  return SKILL_JSX[name] || null;
}

export function BrandSvg({ name }: { name: string }): React.JSX.Element | null {
  return BRAND_JSX[name] || null;
}

export const BrandImg = memo(function BrandImg({ brand, size, className }: { brand: string; size?: number; className?: string }): React.JSX.Element | null {
  const sz = size || 20;
  const cls = 'brand-icon' + (className ? ' ' + className : '');
  const rec = getBrandRecord(brand);
  const alt = (rec && rec.name) || String(brand || '');
  let src = getBrandIcon(brand, { size: sz * 2 });
  if (!src) src = logoFallbackDataUri(alt.slice(0, 2));
  const key = (rec && rec.key) || brand || '';
  return (
    <img
className={cls}
src={safeSrc(src)}
width={sz}
height={sz}
alt={alt}
loading="lazy"
data-img-fallback
data-brand={key}
      {...(rec && rec.domain ? { 'data-fav-domain': rec.domain } : {})}
    />
  );
});

export function FavTile({ label, bg, domain, alt, size, className, id, brand }: {
label: string;
bg: string;
domain: string;
alt: string;
size: number;
className?: string;
id?: string;
brand?: string;
}): React.JSX.Element {
  const tile = logoFallbackDataUri(label, bg);
  const [fav, setFav] = useState<{ domain: string; url: string } | null>(null);
useEffect(() => {
    if (!domain) return undefined;
    return probeFavicon(domain, 64, (url) => {
      if (url) setFav({ domain, url });
    });
  }, [domain]);
  const src = fav && fav.domain === domain ? fav.url : tile;
  return <img id={id} className={className} data-brand={brand} src={safeSrc(src)} alt={alt} width={size} height={size} />;
}
