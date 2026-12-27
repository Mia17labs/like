export const MONDAY_PACKS: string[] = ['ficha-vende', 'landing-wa', 'sprint-resenas', 'campana-14', 'pack-season'];
export interface AppCatalogItem { id: string; name: string; icon: string; color: string; logo?: string; domain?: string; desc: string; open: string; use: string; }
export const APP_CATALOG: AppCatalogItem[] = [
    { id: 'canva', name: 'Canva', icon: 'C', color: '#00c4cc', logo: '', domain: 'canva.com', desc: 'Diseños, posts, stories y presentaciones.', open: 'https://www.canva.com/', use: 'Crea creatividades del pack y de campañas.' },
    { id: 'figma', name: 'Figma', icon: 'F', color: '#a259ff', logo: 'https://cdn.simpleicons.org/figma/F24E1E', desc: 'Wireframes y UI de landings.', open: 'https://www.figma.com/', use: 'Diseña la web antes de generarla en Webs.' },
    { id: 'notion', name: 'Notion', icon: 'N', color: '#ffffff', logo: 'https://cdn.simpleicons.org/notion/ffffff', desc: 'Playbooks y docs de propuesta.', open: 'https://www.notion.so/', use: 'Guarda guiones WA y objeciones del equipo.' },
    { id: 'capcut', name: 'CapCut', icon: '▶', color: '#111', logo: '', domain: 'capcut.com', desc: 'Vídeo corto para RRSS locales.', open: 'https://www.capcut.com/', use: 'Reels / TikTok del negocio local.' },
    { id: 'meta', name: 'Meta Business', icon: '∞', color: '#0081fb', logo: 'https://cdn.simpleicons.org/meta/0081FB', desc: 'Facebook e Instagram Ads.', open: 'https://business.facebook.com/', use: 'Lanza campañas Meta del módulo Campañas.' },
    { id: 'googleAds', name: 'Google Ads', icon: 'G', color: '#4285f4', logo: 'https://cdn.simpleicons.org/googleads/4285F4', desc: 'Search, Performance Max, Local.', open: 'https://ads.google.com/', use: 'Campañas de búsqueda y ficha local.' },
    { id: 'tiktok', name: 'TikTok Ads', icon: 'T', color: '#000', logo: 'https://cdn.simpleicons.org/tiktok/ffffff', desc: 'Anuncios en TikTok.', open: 'https://ads.tiktok.com/', use: 'Tráfico joven y viral local.' },
    { id: 'googleDrive', name: 'Google Drive', icon: 'D', color: '#4285f4', logo: 'https://cdn.simpleicons.org/googledrive/4285F4', desc: 'Entregables y carpetas de cliente.', open: 'https://drive.google.com/', use: 'Sube prototipos y facturas.' },
    { id: 'gmail', name: 'Gmail', icon: 'M', color: '#EA4335', logo: 'https://cdn.simpleicons.org/gmail/EA4335', desc: 'Correo del comercial.', open: 'https://mail.google.com/', use: 'Seguimiento manual de propuestas.' },
    { id: 'whatsapp', name: 'WhatsApp Web', icon: 'W', color: '#25D366', logo: 'https://cdn.simpleicons.org/whatsapp/25D366', desc: 'Mensajes a leads con teléfono.', open: 'https://web.whatsapp.com/', use: 'Cierra sin llamar · canal prioritario.' },
    { id: 'slack', name: 'Slack', icon: '#', color: '#e01e5a', logo: '', domain: 'slack.com', desc: 'Comunicación del equipo.', open: 'https://app.slack.com/', use: 'Avisos de Radar y cierres.' },
    { id: 'zapier', name: 'Zapier', icon: 'Z', color: '#ff4a00', logo: 'https://cdn.simpleicons.org/zapier/FF4A00', desc: 'Automatizaciones no-code.', open: 'https://zapier.com/app/zaps', use: 'Conecta formularios → CRM externo.' }
];
