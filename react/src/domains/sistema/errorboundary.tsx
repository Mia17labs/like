import { Component } from 'react';
import type { ReactNode } from 'react';

import { safeCatch } from '../../lib/utils';

interface Props {
view: string;
children?: ReactNode;
}

interface State {
error: Error | null;
}

export class ViewErrorBoundary extends Component<Props, State> {
state: State = { error: null };

static getDerivedStateFromError(error: Error): State {
    return { error };
  }

componentDidCatch(error: Error): void {
    try {
safeCatch(error, 'view:' + this.props.view);
    } catch {
      /* noop */
    }
  }

reset = (): void => {
this.setState({ error: null });
  };

render(): ReactNode {
    if (this.state.error) {
      return (
        <section className="card card-pad u-mt14" role="alert" data-view-error={this.props.view}>
<p className="dim">Esta vista no se pudo mostrar ({this.props.view}).</p>
<button type="button" className="btn" onClick={this.reset}>
Reintentar
          </button>
</section>
      );
    }
    return this.props.children ?? null;
  }
}
