import { useView } from '../../store/slices/view';
import { callHelpToggle } from './help';
import { MiCuentaCard } from './users-sb';

export function CuentaView(): React.JSX.Element {
  const view = useView();
  return (
    <section className={view === 'cuenta' ? 'view active' : 'view'} id="view-cuenta">
      <div className="view-head">
        <h2>
          Cuenta{' '}
          <button
            type="button"
            className="help-dot help-dot--sm"
            onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
            data-arg="cuenta"
            data-help-key="cuenta"
            aria-label="Ayuda: Cuenta"
            aria-expanded="false"
          >
            ?
          </button>
        </h2>
        <p>Tu nombre, tu contraseña y tu avatar (el avatar se ve en el chat de equipo).</p>
      </div>
      <MiCuentaCard />
    </section>
  );
}
