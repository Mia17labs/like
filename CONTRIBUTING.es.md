# ¿Cómo colaborar?

<sub><a href="CONTRIBUTING.md">English</a> · <b>Español</b></sub>

<sub>Gracias por querer mejorar el proyecto. Estas reglas mantienen el código y la documentación al mismo nivel de calidad que el resto del repositorio.</sub>

---

## 1. Entorno local

<sub>Requisitos: Node.js 20+ y npm.</sub>

```bash
cd react
npm ci
npm run dev
```

<sub>La app queda en **http://127.0.0.1:8902/**. En modo local (sin `.env`) se entra con **`admin` / `admin`** y los datos se guardan solo en el navegador.</sub>

<sub>Si vas a trabajar con Supabase, copia `react/.env.example` a `react/.env` con tus propias credenciales de desarrollo. **Nunca** subas `.env`.</sub>

---

## 2. Pruebas

<sub>Ejecuta desde `react/`:</sub>

```bash
sh scripts/gate-fast.sh
sh scripts/gate-full.sh
npm run test:coverage
```

- <sub>Si tocas interfaz, ejecuta `npx playwright test --workers=4` y prueba en escritorio y a 390 px. Si tocas lógica, añade o actualiza tests.</sub>
- <sub>Guardas del repo: `npm run check:docs`, `npm run check:repo`, `npm run check:size` y `npm run check:e2e` corren dentro de ambos gates; mantén comandos/enlaces reales, sin secretos ni artefactos, ficheros <= 30 KiB y specs e2e <= 35 tests.</sub>
- <sub>Si tocas CSS, el módulo nuevo debe ir dentro de `@layer base` (`npm run check:css` lo verifica) y no puede entrar ningún `!important` nuevo.</sub>
- <sub>Los oráculos son down-only: bajar una métrica es una mejora válida; subirla falla. `--save` actualiza la baseline cuando se acepta una limpieza.</sub>

---

## 3. Reglas de código

- <sub>**TypeScript estricto:** nada de `any` nuevo (`: any`, `as any`, `any[]`, `?: any`). Usa `unknown`, genéricos o interfaces reales.</sub>
- <sub>**Sin HTML inseguro:** prohibido `innerHTML`, `eval`, `new Function` y atributos `onclick` inline. El HTML dinámico se escapa con `esc()` / `termEsc()`.</sub>
- <sub>**Eventos:** se usa `data-act` + delegación desde `src/lib/events.ts`. Si añades un act nuevo, cúmplelo en `src/lib/actNames.ts` o el gate fallará.</sub>
- <sub>**Red:** solo por `fetchWithTimeout` / `fetchJson` / wrappers de `src/lib/`. Sin `fetch` suelto.</sub>
- <sub>**Estado:** un único estado `S` en `src/core/state` y slices en `src/store/slices/`. No crees estado paralelo.</sub>
- <sub>**DOM y estilos:** mostrar/ocultar con `hidden`, no con `style.display`. Sin `style=""` inline en JSX; usa clases o `data-dyn` + `dynStyles()`.</sub>
- <sub>**DOM gestionado por React:** no mezcles manipulación imperativa con nodos que pinta React.</sub>
- <sub>**Limpieza:** todo timer, listener, observer, `AbortController`, object URL o polling debe tener dueño y limpieza.</sub>
- <sub>**Accesibilidad (WCAG 2.2 AA):** cada campo necesita `<label htmlFor>` o `aria-label`; nada interactivo dentro de otro interactivo; foco visible; contraste suficiente; iconos decorativos con `aria-hidden="true"`.</sub>
- <sub>**CSS:** sin `!important`; reutiliza tokens y patrones existentes en `public/styles.css` y `public/css/`.</sub>
- <sub>**Sin ciclos de import** (`madge` debe quedar en 0) y sin globales nuevos.</sub>

---

## 4. Datos y seguridad

- <sub>**Datos reales o `N/D`.** La app nunca debe inventar métricas, negocios, teléfonos, reseñas, porcentajes ni previsiones. Si no hay fuente real, se muestra `N/D`.</sub>
- <sub>No añadas datos de demostración al código ni al estado inicial de la app.</sub>
- <sub>Prohibido subir al repositorio: `.env`, claves, tokens, contraseñas, volcados de base de datos, backups, datos de clientes, `dist/` o `node_modules/`.</sub>
- <sub>En incidencias ni registros no pegues secretos ni datos personales reales.</sub>

---

## 5. Cambios visibles y documentación

- <sub>Si el cambio se nota en la interfaz, actualiza:</sub>
  - <sub>`react/src/lib/version.ts` (`APP_VERSION`, esquema `0.MINOR.PATCH`: parches 01 a 20 y luego siguiente minor).</sub>
  - <sub>`react/index.html` para que `css/tail.css?v=` coincida con `APP_VERSION`.</sub>
- <sub>Mantén la documentación al día: `README.md` y `README.es.md` si aplica.</sub>
- <sub>Enlaza capturas con ruta relativa y texto alternativo descriptivo. En el README, las miniaturas van dentro de un bloque desplegable, agrupadas por orientación y enlazadas a la captura completa.</sub>
- <sub>Si añades un módulo o herramienta, añade también su icono local en `docs/icons/` cuando aparezca en el README.</sub>

---

## 6. Issues y seguridad

- <sub>En un bug incluye: pasos para reproducir, resultado esperado, resultado real, navegador/versión y consola si aplica. Sin secretos.</sub>
- <sub>Para vulnerabilidades o fugas de credenciales, avisa en privado a los mantenedores del repositorio; no abras una issue pública con el detalle explotable.</sub>
- <sub>Si encuentras un dato personal real en una captura o documento, avísalo de inmediato para retirarlo.</sub>
