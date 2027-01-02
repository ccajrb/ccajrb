import mammoth from 'mammoth';
import { auth } from '../firebase';

export type AcademicFileType = 'docx' | 'pdf' | 'txt';

export interface ExtractedDocumentResult {
  text: string;
  fileType: AcademicFileType;
  fileName: string;
}

const MAX_LOCAL_PDF_BYTES = 30 * 1024 * 1024;
const MAX_SERVER_PDF_BYTES = 8 * 1024 * 1024;
const MAX_DOCX_BYTES = 15 * 1024 * 1024;
const MAX_EXTRACTED_CHARS = 380000;
const MAX_PDF_PAGES = 220;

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

async function extractPdfTextLocally(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const workerUrl = new URL(
    'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
    verbosity: 0,
  });

  const pdfDoc = await loadingTask.promise;
  try {
    const totalPages = Math.min(pdfDoc.numPages, MAX_PDF_PAGES);
    const pageTexts: string[] = [];
    let totalChars = 0;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();
      let pageOut = '';
      let lastY: number | null = null;

      for (const rawItem of content.items) {
        if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
        const piece = rawItem.str;
        const y = Array.isArray(rawItem.transform) ? Number(rawItem.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 3.5) {
          pageOut += '\n';
        } else if (pageOut.length > 0 && !pageOut.endsWith('\n') && !pageOut.endsWith(' ') && !piece.startsWith(' ')) {
          pageOut += ' ';
        }
        pageOut += piece;
        if (rawItem.hasEOL) {
          pageOut += '\n';
          lastY = null;
        } else if (y !== null) {
          lastY = y;
        }
      }

      const cleaned = pageOut.replace(/[ \t]+\n/g, '\n').trim();
      if (cleaned) {
        pageTexts.push(cleaned);
        totalChars += cleaned.length + 2;
      }
      if (totalChars >= MAX_EXTRACTED_CHARS) break;
    }

    return normalizeExtractedText(pageTexts.join('\n\n'));
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}

async function extractPdfTextViaServer(file: File): Promise<string | null> {
  if (file.size > MAX_SERVER_PDF_BYTES) return null;
  const user = auth.currentUser;
  if (!user) return null;
  try {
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
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return null;
    }
    const payload = (await res.json().catch(() => null)) as { text?: string; error?: string } | null;
    if (!res.ok || !payload) {
      return null;
    }
    const text = normalizeExtractedText(payload.text || '');
    return text.length >= 10 ? text : null;
  } catch {
    return null;
  }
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
    if (file.size > MAX_LOCAL_PDF_BYTES) {
      throw new Error('El PDF excede el límite máximo de 30 MB.');
    }

    let localError = '';
    try {
      const localText = await extractPdfTextLocally(file);
      if (localText.length >= 10) {
        return { text: localText, fileType: 'pdf', fileName };
      }
    } catch (err) {
      localError = err instanceof Error ? err.message : String(err);
    }

    // Fallback to server OCR/multimodal PDF extraction when available
    const serverText = await extractPdfTextViaServer(file);
    if (serverText && serverText.length >= 10) {
      return { text: serverText, fileType: 'pdf', fileName };
    }

    if (localError) {
      throw new Error(
        `No se pudo leer el PDF en el navegador (${localError}). Si es un archivo escaneado, conviértelo a Word (.docx) o pega el texto.`
      );
    }

    throw new Error(
      'Este PDF parece estar escaneado como imagen sin texto seleccionable. Guárdalo como Word (.docx) o pega el texto del programa.'
    );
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

const MAX_IMAGE_BYTES = 18 * 1024 * 1024;
const MAX_IMAGE_DIM = 1600;

export async function compressImageToDataUrl(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('La fotografía excede el límite de 18 MB.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo abrir la fotografía seleccionada.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('No se pudo procesar la fotografía en el navegador.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function extractImageTextViaServer(dataUrl: string): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const token = await user.getIdToken();
    const res = await fetch('/api/academic/extract-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ base64Data: dataUrl }),
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) return null;
    const payload = (await res.json().catch(() => null)) as { text?: string } | null;
    if (!res.ok || !payload) return null;
    const text = normalizeExtractedText(payload.text || '');
    return text.length >= 5 ? text : null;
  } catch {
    return null;
  }
}

async function extractImageTextLocally(
  dataUrl: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('spa', 1, {
    logger: (m: { status?: string; progress?: number }) => {
      if (onProgress && typeof m.progress === 'number') {
        const pct = Math.max(5, Math.min(99, Math.round(m.progress * 100)));
        if (m.status === 'recognizing text') {
          onProgress(pct);
        }
      }
    },
  });
  try {
    const { data } = await worker.recognize(dataUrl);
    return normalizeExtractedText(data?.text || '');
  } finally {
    await worker.terminate().catch(() => undefined);
  }
}

export async function extractTextFromCameraImage(
  file: File,
  onProgress?: (pct: number) => void
): Promise<ExtractedDocumentResult & { previewDataUrl: string }> {
  const fileName = (file.name || `foto_${Date.now()}.jpg`).slice(0, 200);
  const lower = fileName.toLowerCase();
  const isImage =
    file.type.startsWith('image/') ||
    /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(lower);
  if (!isImage) {
    throw new Error('Selecciona o toma una fotografía válida (JPG, PNG o WebP).');
  }

  onProgress?.(5);
  const previewDataUrl = await compressImageToDataUrl(file);
  onProgress?.(15);

  // Try multimodal server OCR first (best for handwriting), then fall back to in-browser Spanish OCR
  const serverText = await extractImageTextViaServer(previewDataUrl);
  if (serverText) {
    onProgress?.(100);
    return { text: serverText, fileType: 'txt', fileName, previewDataUrl };
  }

  try {
    const localText = await extractImageTextLocally(previewDataUrl, onProgress);
    onProgress?.(100);
    return { text: localText, fileType: 'txt', fileName, previewDataUrl };
  } catch {
    onProgress?.(100);
    return { text: '', fileType: 'txt', fileName, previewDataUrl };
  }
}

export async function compressDataUrlForStorage(
  dataUrl: string,
  maxChars = 650000
): Promise<string> {
  if (dataUrl.length <= maxChars) return dataUrl;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo comprimir la fotografía para guardarla.'));
    el.src = dataUrl;
  });

  const attempts = [
    { maxDim: 1280, quality: 0.72 },
    { maxDim: 1080, quality: 0.62 },
    { maxDim: 900, quality: 0.55 },
    { maxDim: 760, quality: 0.48 },
  ];

  for (const attempt of attempts) {
    const scale = Math.min(
      1,
      attempt.maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const candidate = canvas.toDataURL('image/jpeg', attempt.quality);
    if (candidate.length <= maxChars) return candidate;
  }

  throw new Error('La fotografía es demasiado pesada. Intenta tomarla más cerca o con menor resolución.');
}


