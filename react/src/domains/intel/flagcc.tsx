export function FlagCc({ cc }: { cc?: string | null }): React.JSX.Element {
  return <span className="flag">{cc || '?'}</span>;
}
