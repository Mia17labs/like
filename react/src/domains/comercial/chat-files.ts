
import { uploadTeamFile, type ChatFile } from '../../lib/team-chat';
import { toast } from '../../lib/dom';

let _pendingFile: ChatFile | null = null;

function paintAttachChip(): void {
  try {
    const el = document.getElementById('teamChatAttach');
    if (!el) return;
    if (_pendingFile) {
      el.hidden = false;
      el.textContent = _pendingFile.name;
    } else {
      el.hidden = true;
      el.textContent = '';
    }
  } catch { /* noop */ }
}

export function peekTeamChatFile(): ChatFile | null {
  return _pendingFile;
}

export function takeTeamChatFile(): ChatFile | null {
  const f = _pendingFile;
  _pendingFile = null;
  paintAttachChip();
  return f;
}

export function clearTeamChatFile(): void {
  _pendingFile = null;
  paintAttachChip();
}

export async function stageTeamChatFile(f: File | null | undefined): Promise<boolean> {
  if (!f) return false;
  try {
    toast('Subiendo adjunto…');
  } catch { /* noop */ }
  const r = await uploadTeamFile(f);
  if (!r.ok || !r.file) {
    const why = r.error === 'tipo' ? 'Solo imágenes y PDF.'
      : r.error === 'tamaño' ? 'Máximo 10 MB.'
      : r.error === 'nosession' ? 'Sin sesión.'
      : 'No se pudo subir (red).';
    try {
      toast('Adjunto no válido: ' + why, 'err');
    } catch { /* noop */ }
    return false;
  }
  _pendingFile = r.file;
  paintAttachChip();
  return true;
}
