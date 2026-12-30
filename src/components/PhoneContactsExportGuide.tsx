import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Laptop,
  MessageCircle,
  Send,
  Smartphone,
  Upload,
  UserCheck,
} from 'lucide-react';

interface PhoneContactsExportGuideProps {
  onSelectImportMode?: (mode: 'archivo' | 'vcf' | 'pegar' | 'manual') => void;
  defaultExpanded?: boolean;
}

type DeviceTab = 'android' | 'samsung' | 'iphone' | 'pc';

const END_TO_END_STEPS = [
  {
    num: '1',
    title: 'Descarga los números',
    detail: 'Exporta tus contactos del celular (.vcf) o de Google Contacts (.csv / Excel).',
    icon: Download,
    mode: 'vcf' as const,
  },
  {
    num: '2',
    title: 'Sube el archivo aquí',
    detail: 'El sistema limpia guiones, detecta 10 dígitos y omite teléfonos repetidos.',
    icon: Upload,
    mode: 'archivo' as const,
  },
  {
    num: '3',
    title: 'Completa los datos',
    detail: 'Revisa nombre, plantel y modalidad; agrega los faltantes con "Manual" o "Pegar".',
    icon: UserCheck,
    mode: 'manual' as const,
  },
  {
    num: '4',
    title: 'Redacta y envía (20/20)',
    detail: 'Usa {nombre}, {plantel} y {modalidad}. Envía en lotes de 20 respetando la pausa.',
    icon: Send,
    mode: null,
  },
  {
    num: '5',
    title: 'Registra respuestas',
    detail: 'Marca Enviado, Respondió, Inscrito o Baja y descarga tu respaldo en Excel.',
    icon: FileSpreadsheet,
    mode: null,
  },
];

const DEVICE_PROCEDURES: Record<
  DeviceTab,
  {
    label: string;
    fileType: string;
    steps: string[];
    tip: string;
  }
> = {
  android: {
    label: 'Android (Google Contactos)',
    fileType: 'Archivo .vcf',
    steps: [
      'Abre la aplicación "Contactos" (icono azul de persona) en tu celular.',
      'Toca "Corregir y administrar" en la parte inferior (o el menú ≡ arriba a la izquierda).',
      'Selecciona "Exportar a un archivo" (o "Ajustes → Exportar").',
      'Si te pregunta qué cuenta exportar, elige la cuenta de Gmail o "Teléfono" donde guardaste los prospectos.',
      'Confirma el nombre (por ejemplo: contacts.vcf) y toca "Guardar" en la carpeta Descargas.',
      'Envíate el archivo .vcf por WhatsApp Web, correo o cable a tu computadora —o entra directo desde el celular— y súbelo en la pestaña "Celular (.vcf)".',
    ],
    tip: 'Si tienes muchos contactos personales mezclados, crea primero una etiqueta llamada "Prospectos" en la app Contactos para exportar solo esos.',
  },
  samsung: {
    label: 'Samsung Galaxy',
    fileType: 'Archivo .vcf',
    steps: [
      'Abre la app "Contactos" de Samsung.',
      'Toca el menú de 3 líneas (≡) arriba a la izquierda.',
      'Entra a "Administrar contactos" → "Importar o exportar contactos".',
      'Toca "Exportar" y elige "Almacenamiento interno" (se guardará un archivo .vcf en Descargas).',
      'También puedes elegir "Compartir" para enviarte el archivo .vcf directo por WhatsApp o correo a tu computadora.',
      'Regresa aquí, elige la pestaña "Celular (.vcf)" y carga el archivo.',
    ],
    tip: 'En Samsung el archivo suele guardarse en Mis archivos → Almacenamiento interno → Download.',
  },
  iphone: {
    label: 'iPhone (iCloud)',
    fileType: 'Archivo .vcf',
    steps: [
      'Desde la computadora entra a icloud.com/contacts e inicia sesión con tu Apple ID (o usa la app "Contactos" si estás en Mac).',
      'Si quieres exportar solo prospectos, selecciónalos con Ctrl + clic (o abre una lista). Para todos, pulsa el engranaje (⚙) abajo a la izquierda y elige "Seleccionar todos".',
      'Pulsa de nuevo el engranaje (⚙) y selecciona "Exportar vCard…".',
      'Se descargará un archivo .vcf directo en la carpeta Descargas de tu computadora.',
      'En esta pantalla entra a la pestaña "Celular (.vcf)", selecciona ese archivo y el sistema cargará nombres y teléfonos automáticamente.',
    ],
    tip: 'Si no tienes acceso a iCloud en la PC, en el iPhone puedes ir a Contactos → Listas → mantén presionada la lista "Todos en iCloud" → "Exportar" y envíate el archivo .vcf por correo o WhatsApp.',
  },
  pc: {
    label: 'Google Contacts (PC)',
    fileType: 'Excel / CSV',
    steps: [
      'En la computadora abre contacts.google.com con la misma cuenta Gmail sincronizada con el celular del plantel.',
      'Marca la casilla de un contacto y arriba elige "Seleccionar todos" (o selecciona la etiqueta "Prospectos").',
      'Haz clic en el icono "Exportar" (flecha hacia arriba) en la barra superior o en el menú izquierdo.',
      'Elige "CSV de Google" (ideal para abrir y completar datos en Excel) o "vCard (para contactos de iOS)".',
      'Sube el archivo CSV en la pestaña "Excel / CSV" (o el .vcf en "Celular (.vcf)").',
    ],
    tip: 'Si usas "CSV de Google", puedes abrirlo en Excel antes de subirlo para borrar contactos familiares o agregar las columnas Plantel y Modalidad.',
  },
};

export const PhoneContactsExportGuide: React.FC<PhoneContactsExportGuideProps> = ({
  onSelectImportMode,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [device, setDevice] = useState<DeviceTab>('android');
  const activeProc = DEVICE_PROCEDURES[device];

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
      {/* Always-visible 5-step End-to-End Strip */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
              Ruta completa · De tu celular al envío por WhatsApp
            </p>
            <h4 className="text-sm sm:text-base font-bold text-[#0B243E]">
              Paso a paso para descargar contactos, completar registros y enviar mensajes
            </h4>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#12385E] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>
              {expanded ? 'Ocultar guía del celular' : 'Ver cómo descargar contactos del cel'}
            </span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {END_TO_END_STEPS.map((step) => {
            const Icon = step.icon;
            const clickable = Boolean(step.mode && onSelectImportMode);
            return (
              <div
                key={step.num}
                onClick={() => {
                  if (step.mode && onSelectImportMode) {
                    onSelectImportMode(step.mode);
                  }
                  if (step.num === '1') {
                    setExpanded(true);
                  }
                }}
                role={clickable || step.num === '1' ? 'button' : undefined}
                tabIndex={clickable || step.num === '1' ? 0 : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    if (step.mode && onSelectImportMode) onSelectImportMode(step.mode);
                    if (step.num === '1') setExpanded(true);
                  }
                }}
                className={`rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-1.5 transition-colors ${
                  clickable || step.num === '1'
                    ? 'hover:border-sky-400 hover:bg-sky-50/60 cursor-pointer'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#0B243E] text-amber-300 text-[10px] font-bold font-mono tabular-nums">
                    {step.num}
                  </span>
                  <Icon className="w-3.5 h-3.5 text-sky-800 shrink-0" />
                </div>
                <p className="text-xs font-bold text-[#0B243E] leading-snug">{step.title}</p>
                <p className="text-[11px] text-slate-600 leading-snug">{step.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Phone Contact Download Procedure */}
      {expanded && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#0B243E] flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-sky-700" />
              <span>Elige cómo sacar los números telefónicos de tu equipo:</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'android', label: 'Android', icon: Smartphone },
                  { id: 'samsung', label: 'Samsung', icon: Smartphone },
                  { id: 'iphone', label: 'iPhone', icon: Smartphone },
                  { id: 'pc', label: 'PC / Google', icon: Laptop },
                ] as const
              ).map((tab) => {
                const TabIcon = tab.icon;
                const active = device === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDevice(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0B243E] text-white border-[#0B243E]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h5 className="text-xs sm:text-sm font-bold text-[#0B243E]">
                {activeProc.label}
              </h5>
              <span className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-900">
                Genera: {activeProc.fileType}
              </span>
            </div>

            <ol className="space-y-2">
              {activeProc.steps.map((text, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-950 leading-relaxed">
              <strong>Consejo práctico:</strong> {activeProc.tip}
            </div>

            <div className="rounded-lg bg-emerald-50/80 border border-emerald-200 px-3 py-2.5 space-y-1">
              <p className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>¿Qué sigue después de subir el archivo?</span>
              </p>
              <p className="text-[11px] text-emerald-900 leading-relaxed">
                1) Revisa la tabla de abajo y completa cualquier nombre, plantel o modalidad que falte.
                2) Verifica que los números sean de <strong>10 dígitos</strong> (el sistema quita automáticamente +52, guiones y duplicados).
                3) Ajusta tu mensaje en el cuadro de texto usando <code>{'{nombre}'}</code> y <code>{'{plantel}'}</code>.
                4) Usa la <strong>Cola de Envío Controlado</strong> de arriba para enviar de <strong>20 en 20</strong> con pausa automática.
                5) Cambia cada contacto a <em>Respondió</em>, <em>Inscrito</em> o <em>Baja</em> y pulsa <strong>Exportar Excel (CSV)</strong> al terminar tu jornada.
              </p>
            </div>

            {onSelectImportMode && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectImportMode(device === 'pc' ? 'archivo' : 'vcf')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {device === 'pc'
                      ? 'Ir a subir archivo Excel / CSV'
                      : 'Ir a subir mi archivo .vcf del cel'}
                  </span>
                </button>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                  <span>No necesitas instalar apps ni conectar tu WhatsApp por código.</span>
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
