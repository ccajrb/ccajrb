import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Images,
  RefreshCw,
  AlertCircle,
  MonitorCheck,
} from 'lucide-react';
import {
  getPhotoDropSession,
  PHOTO_DROP_MAX_PHOTOS,
  uploadPhonePhotoToSession,
  type PhotoDropItem,
  type PhotoDropSession,
} from '../utils/photoDropService';

interface PhonePhotoDropViewProps {
  sessionId: string;
}

export const PhonePhotoDropView: React.FC<PhonePhotoDropViewProps> = ({ sessionId }) => {
  const [session, setSession] = useState<PhotoDropSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [sentPhotos, setSentPhotos] = useState<PhotoDropItem[]>([]);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');
    void getPhotoDropSession(sessionId)
      .then((sess) => {
        if (!active) return;
        if (!sess || !sess.active) {
          setErrorMsg('Esta sesión QR ya se cerró o venció. Genera un nuevo QR en la pantalla de tu PC.');
          setSession(null);
        } else {
          setSession(sess);
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err instanceof Error ? err.message : 'No se pudo conectar con la PC.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !session) return;
    const files = Array.from(fileList);
    setUploading(true);
    setErrorMsg('');
    let okCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        setUploadStatus(`Comprimiendo y enviando foto ${i + 1} de ${files.length}...`);
        const uploaded = await uploadPhonePhotoToSession(session.id, files[i]);
        setSentPhotos((prev) => [uploaded, ...prev]);
        setSession((prev) =>
          prev ? { ...prev, photoCount: prev.photoCount + 1 } : prev
        );
        okCount += 1;
      }
      setUploadStatus(
        okCount === 1
          ? 'Foto enviada a tu PC correctamente.'
          : `${okCount} fotos enviadas a tu PC correctamente.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo enviar la foto. Verifica que la sesión siga abierta en tu PC.'
      );
      setUploadStatus('');
    } finally {
      setUploading(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const remaining = session ? Math.max(0, PHOTO_DROP_MAX_PHOTOS - session.photoCount) : 0;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      <header className="bg-[#0B243E] text-white px-4 py-4">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">
              Escáner de Fichas · Celular → PC
            </h1>
            <p className="text-xs text-sky-200">
              COBARA / Colegio de Bachilleres de Saltillo
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 space-y-5">
        {loading && (
          <div className="rounded-xl bg-white border border-slate-200 p-8 flex flex-col items-center gap-3 text-center">
            <RefreshCw className="w-6 h-6 animate-spin text-[#0B243E]" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-700">
              Conectando con la pantalla de tu PC...
            </p>
          </div>
        )}

        {!loading && errorMsg && !session && (
          <div className="rounded-xl bg-white border border-red-200 p-6 space-y-3 text-center">
            <AlertCircle className="w-8 h-8 text-red-600 mx-auto" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">Sesión no disponible</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{errorMsg}</p>
          </div>
        )}

        {!loading && session && (
          <>
            <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <MonitorCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#0B243E]">Conectado a la PC</p>
                  <p className="text-xs text-slate-500">
                    Plantel {session.plantel === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                {session.photoCount}/{PHOTO_DROP_MAX_PHOTOS}
              </span>
            </div>

            {/* Hidden file inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => void handleFilesSelected(e.target.files)}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void handleFilesSelected(e.target.files)}
            />

            <div className="space-y-3">
              <button
                type="button"
                disabled={uploading || remaining === 0}
                onClick={() => cameraInputRef.current?.click()}
                className="w-full py-4 px-5 rounded-xl bg-[#0B243E] hover:bg-[#12385E] disabled:opacity-50 text-white font-bold text-base flex items-center justify-center gap-3 shadow-sm cursor-pointer"
              >
                {uploading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Camera className="w-6 h-6" aria-hidden="true" />
                )}
                <span>{uploading ? 'Enviando...' : 'Tomar foto de ficha'}</span>
              </button>

              <button
                type="button"
                disabled={uploading || remaining === 0}
                onClick={() => galleryInputRef.current?.click()}
                className="w-full py-3.5 px-5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-[#0B243E] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Images className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>Elegir varias fotos de la galería</span>
              </button>
            </div>

            {uploadStatus && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-900">
                {uploading ? (
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                )}
                <span>{uploadStatus}</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
                {errorMsg}
              </div>
            )}

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 space-y-1">
              <p className="font-bold">Consejo para que la letra a mano se lea bien:</p>
              <p className="leading-relaxed">
                Toma la foto de frente, con buena iluminación, sin sombra del celular encima y agrupando de 5 a 8 fichas planas sobre la mesa.
              </p>
            </div>

            {sentPhotos.length > 0 && (
              <section className="space-y-2.5 pt-2">
                <h2 className="text-xs font-bold text-[#0B243E]">
                  Enviadas en este teléfono ({sentPhotos.length})
                </h2>
                <div className="grid grid-cols-3 gap-2.5">
                  {sentPhotos.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg overflow-hidden border border-slate-200 bg-white"
                    >
                      <div className="aspect-[4/3] bg-slate-100 relative">
                        <img
                          src={item.dataUrl}
                          alt={item.fileName}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute right-1 top-1 rounded-full bg-emerald-600 text-white p-0.5">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};
