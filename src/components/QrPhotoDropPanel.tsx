import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Camera,
  Check,
  Copy,
  Download,
  Maximize2,
  QrCode,
  RefreshCw,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { type CampusId } from '../campusConfig';
import {
  buildPhoneDropUrl,
  closeAndClearPhotoDropSession,
  createPhotoDropSession,
  deletePhotoDropItem,
  getPhotoDropSession,
  loadSavedSessionId,
  saveActiveSessionId,
  subscribePhotoDropPhotos,
  type PhotoDropItem,
} from '../utils/photoDropService';

interface QrPhotoDropPanelProps {
  campusId: CampusId;
  campusLabel: string;
  staffUid?: string;
}

export const QrPhotoDropPanel: React.FC<QrPhotoDropPanelProps> = ({
  campusId,
  campusLabel,
  staffUid,
}) => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [shareUrl, setShareUrl] = useState<string>('');
  const [photos, setPhotos] = useState<PhotoDropItem[]>([]);
  const [busy, setBusy] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedPhotoId, setCopiedPhotoId] = useState<string | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<PhotoDropItem | null>(null);

  // Restore active session on mount or campus switch
  useEffect(() => {
    let cancelled = false;
    const saved = loadSavedSessionId(campusId);
    if (!saved) {
      setSessionId(null);
      setQrDataUrl('');
      setShareUrl('');
      setPhotos([]);
      return;
    }
    void getPhotoDropSession(saved)
      .then((sess) => {
        if (cancelled) return;
        if (sess && sess.active) {
          setSessionId(sess.id);
        } else {
          saveActiveSessionId(campusId, null);
          setSessionId(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSessionId(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [campusId]);

  // Build QR image & subscribe to incoming phone photos
  useEffect(() => {
    if (!sessionId) {
      setQrDataUrl('');
      setShareUrl('');
      setPhotos([]);
      return;
    }
    const url = buildPhoneDropUrl(sessionId);
    setShareUrl(url);
    void QRCode.toDataURL(url, {
      width: 280,
      margin: 2,
      color: { dark: '#0B243E', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((img) => setQrDataUrl(img))
      .catch(() => setErrorMsg('No se pudo generar la imagen del código QR.'));

    const unsub = subscribePhotoDropPhotos(
      sessionId,
      (items) => {
        setPhotos(items);
        setErrorMsg('');
      },
      (msg) => setErrorMsg(msg)
    );
    return () => unsub();
  }, [sessionId]);

  const handleOpenSession = async () => {
    if (!staffUid) {
      setErrorMsg('Inicia sesión para generar un código QR seguro.');
      return;
    }
    setBusy(true);
    setErrorMsg('');
    try {
      const created = await createPhotoDropSession(campusId, staffUid);
      setSessionId(created.id);
    } catch {
      setErrorMsg('No se pudo abrir la sesión QR. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const handleCloseSession = async () => {
    if (!sessionId) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await closeAndClearPhotoDropSession(
        campusId,
        sessionId,
        photos.map((p) => p.id)
      );
      setSessionId(null);
      setPhotos([]);
      setQrDataUrl('');
      setShareUrl('');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setErrorMsg('No se pudo copiar el enlace automáticamente.');
    }
  };

  const handleDownloadPhoto = (photo: PhotoDropItem) => {
    const a = document.createElement('a');
    a.href = photo.dataUrl;
    a.download = photo.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAll = () => {
    photos.forEach((photo, idx) => {
      window.setTimeout(() => handleDownloadPhoto(photo), idx * 240);
    });
  };

  const handleCopyPhotoImage = async (photo: PhotoDropItem) => {
    try {
      const res = await fetch(photo.dataUrl);
      const blob = await res.blob();
      // Convert JPEG to PNG blob for widest ClipboardItem support on Chrome/Edge
      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('No canvas'));
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No blob'))), 'image/png');
        };
        img.onerror = reject;
        img.src = photo.dataUrl;
      });
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob || blob })]);
        setCopiedPhotoId(photo.id);
        window.setTimeout(() => setCopiedPhotoId(null), 2000);
      } else {
        handleDownloadPhoto(photo);
      }
    } catch {
      handleDownloadPhoto(photo);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!sessionId) return;
    try {
      await deletePhotoDropItem(sessionId, photoId);
    } catch {
      setErrorMsg('No se pudo eliminar la foto.');
    }
  };

  const approxKb = (dataUrl: string) => Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));

  return (
    <div className="mb-6 rounded-xl border border-sky-200 bg-sky-50/60 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0B243E] text-white flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0B243E]">
              Recibir fotos directo desde tu celular con código QR
            </h3>
            <p className="text-xs text-slate-600 mt-0.5 max-w-2xl">
              Escanea el QR con la cámara de tu teléfono. Cada foto que tomes de las fichas escritas a mano aparecerá aquí al instante para copiarla con <kbd className="px-1 py-0.5 rounded bg-white border border-slate-300 font-mono text-[10px]">Ctrl+V</kbd> en Gemini o descargarla.
            </p>
          </div>
        </div>

        {!sessionId ? (
          <button
            type="button"
            onClick={handleOpenSession}
            disabled={busy || !staffUid}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12385E] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            {busy ? (
              <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Smartphone className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Abrir QR para Celular</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {photos.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadAll}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Descargar todas ({photos.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseSession}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cerrar y borrar sesión</span>
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {sessionId && (
        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5 pt-2 border-t border-sky-200">
          {/* QR Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col items-center text-center gap-2.5">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Código QR para enviar fotos de fichas desde el celular"
                className="w-48 h-48 object-contain rounded-md border border-slate-100"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-500">
                Generando QR...
              </div>
            )}
            <p className="text-[11px] font-medium text-slate-700 leading-snug">
              1. Abre la cámara de tu cel y escanea.<br />
              2. Toma fotos de 5 a 8 fichas.<br />
              3. Aparecen aquí al instante.
            </p>
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-[#0B243E] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Enlace copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>
          </div>

          {/* Live Incoming Photos Gallery */}
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0B243E]">
                Fotos recibidas ({photos.length}) · Plantel {campusLabel}
              </p>
              <span className="text-[11px] text-slate-600 tabular-nums">
                En espera en tiempo real (máx. 60 fotos por sesión)
              </span>
            </div>

            {photos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 min-h-[196px] flex flex-col items-center justify-center p-6 text-center gap-2">
                <Camera className="w-7 h-7 text-slate-400" aria-hidden="true" />
                <p className="text-xs font-semibold text-slate-700">
                  Aún no llegan fotos de tu celular
                </p>
                <p className="text-[11px] text-slate-500 max-w-sm">
                  En cuanto escanees el QR y tomes una foto, aparecerá automáticamente en esta bandeja. Funciona con Wi-Fi o datos móviles.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
                {photos.map((photo) => {
                  const isCopied = copiedPhotoId === photo.id;
                  return (
                    <div
                      key={photo.id}
                      className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setZoomPhoto(photo)}
                        className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer group"
                        title="Ver imagen en grande"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.fileName}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                        />
                        <span className="absolute right-1.5 bottom-1.5 rounded bg-slate-900/75 p-1 text-white opacity-90">
                          <Maximize2 className="w-3 h-3" aria-hidden="true" />
                        </span>
                      </button>
                      <div className="p-2 space-y-1.5">
                        <p className="text-[11px] font-medium text-slate-800 truncate" title={photo.fileName}>
                          {photo.fileName}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500 tabular-nums">
                          {photo.width}×{photo.height} · ~{approxKb(photo.dataUrl)} KB
                        </p>
                        <div className="flex items-center gap-1 pt-0.5">
                          <button
                            type="button"
                            onClick={() => void handleCopyPhotoImage(photo)}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded bg-sky-900 hover:bg-sky-950 text-white text-[10px] font-semibold cursor-pointer"
                            title="Copiar imagen para pegar en Gemini"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>Copiada</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Copiar</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadPhoto(photo)}
                            className="p-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                            title="Descargar JPG"
                          >
                            <Download className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeletePhoto(photo.id)}
                            className="p-1 rounded border border-slate-300 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-500 cursor-pointer"
                            title="Eliminar foto"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightbox preview */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 p-4 flex items-center justify-center"
          onClick={() => setZoomPhoto(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B243E] truncate">{zoomPhoto.fileName}</p>
                <p className="text-xs font-mono text-slate-500 tabular-nums">
                  {zoomPhoto.width}×{zoomPhoto.height} px · ~{approxKb(zoomPhoto.dataUrl)} KB
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyPhotoImage(zoomPhoto)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-900 text-white text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copiar imagen</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPhoto(zoomPhoto)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Descargar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomPhoto(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  title="Cerrar"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[75vh] overflow-auto p-3">
              <img
                src={zoomPhoto.dataUrl}
                alt={zoomPhoto.fileName}
                className="max-h-[70vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
