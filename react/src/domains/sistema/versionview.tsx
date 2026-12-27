import { APP_VERSION, versionLabel } from '../../lib/version';

export function VersionFoot(): React.JSX.Element {
  return (
    <span id="verPill" className="ver-pill" title={'Versión de MiaLike v' + APP_VERSION}>
      {versionLabel()}
    </span>
  );
}
