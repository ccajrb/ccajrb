import mammoth from 'mammoth';
import { auth } from '../firebase';

export type AcademicFileType = 'docx' | 'pdf' | 'txt';

export interface ExtractedDocumentResult {
  text: string;
  fileType: AcademicFileType;
  fileName: string;
}

const MAX_PDF_BYTES = 8 * 1024 * 1024;
const MAX_DOCX_BYTES = 15 * 1024 * 1024;
const MAX_EXTRACTED_CHARS = 380000;

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_EXTRACTED_CHARS);
}

function fileToBase64DataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer el contenido del archivo PDF.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo seleccionado.'));
    reader.readAsDataURL(file);
  });
}

async function decodeTextFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const utf8 = new TextDecoder('utf-8').decode(buffer);
  if (utf8.includes('\uFFFD')) {
    return new TextDecoder('windows-1252').decode(buffer);
  }
  return utf8;
}

export async function extractTextFromAcademicFile(file: File): Promise<ExtractedDocumentResult> {
  const fileName = (file.name || 'documento').slice(0, 200);
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.doc') && !lower.endsWith('.docx')) {
    throw new Error(
      'El formato antiguo de Word (.doc) no se puede leer directamente. Guárdalo como Word (.docx) o PDF e inténtalo de nuevo.'
    );
  }

  if (lower.endsWith('.docx')) {
    if (file.size > MAX_DOCX_BYTES) {
      throw new Error('El archivo Word (.docx) excede el límite de 15 MB.');
    }
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = normalizeExtractedText(result.value || '');
    if (text.length < 10) {
      throw new Error('El documento Word parece estar vacío o solo contiene imágenes sin texto.');
    }
    return { text, fileType: 'docx', fileName };
  }

  if (lower.endsWith('.pdf')) {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error('El PDF excede el límite máximo de 8 MB.');
    }
    const user = auth.currentUser;
    if (!user) {
      throw new Error('Inicia sesión para procesar archivos PDF.');
    }
    const token = await user.getIdToken();
    const base64Data = await fileToBase64DataUrl(file);
    const res = await fetch('/api/academic/extract-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ base64Data }),
    });
    const payload = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
    if (!res.ok) {
      throw new Error(payload.error || 'No se pudo extraer texto del PDF.');
    }
    const text = normalizeExtractedText(payload.text || '');
    if (text.length < 10) {
      throw new Error('No se encontró texto legible dentro del PDF.');
    }
    return { text, fileType: 'pdf', fileName };
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    const raw = await decodeTextFile(file);
    const text = normalizeExtractedText(raw);
    if (text.length < 10) {
      throw new Error('El archivo de texto está vacío o es demasiado corto.');
    }
    return { text, fileType: 'txt', fileName };
  }

  throw new Error('Formato no soportado. Sube un archivo Word (.docx), PDF (.pdf) o texto (.txt).');
}
