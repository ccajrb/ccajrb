import React, { useState } from 'react';
import { ExternalLink, Play, Video } from 'lucide-react';
import type { ManualVideoItem } from '../data/minisplitVideos';

interface VideoCardProps {
  video: ManualVideoItem;
}

export const ManualVideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const [embedActive, setEmbedActive] = useState(false);

  return (
    <article className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
      {video.youtubeId && embedActive ? (
        <div className="aspect-video bg-slate-900 w-full">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      ) : (
        <div className="aspect-video bg-[#0B243E] text-white p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 text-xs text-sky-200">
            <span className="font-mono font-semibold">{video.code}</span>
            <span className="truncate">{video.channel}</span>
          </div>

          <div className="space-y-3">
            <p className="text-sm sm:text-base font-semibold leading-snug line-clamp-2">
              {video.title}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {video.youtubeId ? (
                <button
                  type="button"
                  onClick={() => setEmbedActive(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B243E] bg-white hover:bg-sky-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Reproducir aquí
                </button>
              ) : null}
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  video.youtubeId
                    ? 'text-white border border-white/35 hover:bg-white/10'
                    : 'text-[#0B243E] bg-white hover:bg-sky-50'
                }`}
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                {video.youtubeId ? 'Abrir en YouTube' : video.searchLabel || 'Buscar en YouTube'}
              </a>
            </div>
          </div>

          <p className="text-[11px] text-sky-200/90 truncate">
            {video.youtubeId
              ? 'Video directo verificado · Se reproduce bajo demanda'
              : 'Referencia guiada · Abre resultados directos en YouTube'}
          </p>
        </div>
      )}

      <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            Subtemas {video.subtopicCodes.join(', ')} · {video.whenToWatch}
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{video.purpose}</p>
          <ul className="space-y-1 text-xs text-slate-600 pt-1">
            {video.observePoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <span className="font-mono text-slate-400 shrink-0">—</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 truncate">
            Ref. {video.code} · {video.channel}
          </span>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-sky-800 hover:text-[#0B243E] whitespace-nowrap shrink-0"
          >
            {video.youtubeId ? 'Ver en YouTube' : 'Abrir búsqueda'}
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
};

interface ModuleVideosStripProps {
  moduleNumber: number;
  videos: ManualVideoItem[];
}

export const ModuleVideosStrip: React.FC<ModuleVideosStripProps> = ({
  moduleNumber,
  videos,
}) => {
  if (videos.length === 0) return null;
  return (
    <section
      id={`videos-modulo-${moduleNumber}`}
      className="space-y-4 scroll-mt-24"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
        <h2
          style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
          className="text-xl font-bold text-[#0B243E] flex items-center gap-2"
        >
          <Video className="w-5 h-5 text-sky-700" aria-hidden="true" />
          Videos ilustrativos y referencias ({videos.length})
        </h2>
        <p className="text-xs text-slate-500">
          Requiere conexión a internet · También aparecen como referencias clicables en el PDF.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {videos.map((v) => (
          <ManualVideoCard key={v.id} video={v} />
        ))}
      </div>
    </section>
  );
};
