import { useConnSecOpen, toggleConnSecOpenSlice } from '../../store/slices/connSec';
import { callHelpToggle } from './help';
import { BrandImg } from './icons';
import { exportFullState, importFullState, exportEnv, importEnv } from '../io/io';

export function ConnSecBackup(): React.JSX.Element {
  const secBackup = useConnSecOpen('backup');
  return (
<div className={'conn-sec' + (secBackup ? '' : ' is-collapsed')} id="conn-sec-backup">
<div className="conn-sec-head" onClick={() => toggleConnSecOpenSlice('backup')}>
<span className="conn-sec-num" title="Backup"><svg className="conn-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg></span>
<div>
<h3>Backup <button type="button" className="help-dot help-dot--sm" onClick={(e) => callHelpToggle(e.currentTarget as Element, e)} data-arg="conn.backup" data-help-key="conn.backup" data-stop aria-label="Ayuda: Backup" aria-expanded="false">?</button></h3>
<p>Exportar e importar estado y claves</p>
</div>
<button type="button" className="btn btn-mini conn-fold-btn conn-fold-btn-lg" title="Expandir / plegar" aria-label="Expandir / plegar sección" aria-expanded={secBackup} onClick={(e) => { e.stopPropagation(); toggleConnSecOpenSlice('backup'); }}>▾</button>
</div>
<div className="card card-pad conn-card">
<div className="card-title"><BrandImg brand="wappalyzer" size={20} className="ai-logo" /> Backup completo</div>
<div className="card-sub">JSON with portfolio and keys · do not upload to public repos</div>
<div className="u-frow10w">
<button type="button" className="btn btn-primary" onClick={() => void exportFullState()}>Backup (.json)</button>
<button type="button" className="btn" onClick={() => importFullState()}>Restaurar</button>
<button type="button" className="btn" onClick={() => exportEnv()}>Solo .env</button>
<button type="button" className="btn" onClick={() => importEnv()}>Importar .env</button>
</div>
</div>
</div>
  );
}
