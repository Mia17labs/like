export const STAGES: Array<[string, string]> = [['nuevo', 'Nuevo lead'], ['contactado', 'Contactado'], ['propuesta', 'Propuesta enviada'], ['reunion', 'Reunion'], ['negociacion', 'Negociacion'], ['ganado', 'Ganado'], ['perdido', 'Perdido']];
export const stageLabel = (id?: string) => { const s = STAGES.find((x) => x[0] === id); return s ? s[1] : id; };

export const stageIdxOf = (id?: string): number => {
  const i = STAGES.findIndex((x) => x[0] === (id || 'nuevo'));
  return i >= 0 ? i : STAGES.length;
};
