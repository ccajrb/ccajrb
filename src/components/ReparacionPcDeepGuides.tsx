import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Cpu,
  HardDrive,
  Keyboard,
  Search,
  ShieldCheck,
  Terminal,
  Usb,
  Wrench,
} from 'lucide-react';

interface Props {
  moduleNumber: number;
}

const BIOS_KEYS = [
  { brand: 'Asus (Desktop / Laptop)', setup: 'Supr (Del) o F2', boot: 'F8 (Desktop) / Esc (Laptop)', note: 'EZ Mode / Advanced Mode con F7.' },
  { brand: 'Gigabyte / AORUS', setup: 'Supr (Del)', boot: 'F12', note: 'Q-Flash en F8 para actualizar BIOS.' },
  { brand: 'MSI', setup: 'Supr (Del)', boot: 'F11', note: 'EZ Mode incluye XMP/EXPO y curva de ventiladores.' },
  { brand: 'ASRock', setup: 'F2 o Supr (Del)', boot: 'F11', note: 'Instant Flash desde menú Tool.' },
  { brand: 'HP (Desktop / Laptop)', setup: 'F10 (o Esc → F10)', boot: 'F9 (o Esc → F9)', note: 'Diagnóstico integrado UEFI en F2.' },
  { brand: 'Dell', setup: 'F2', boot: 'F12', note: 'Incluye ePSA Diagnostics en el Boot Menu.' },
  { brand: 'Lenovo (IdeaPad / ThinkPad)', setup: 'F2 / Fn+F2 (o F1)', boot: 'F12 / Fn+F12', note: 'Muchos modelos tienen botón Novo lateral.' },
  { brand: 'Acer', setup: 'F2 (o Supr en torre)', boot: 'F12 (activar en BIOS)', note: 'Activar "F12 Boot Menu" en pestaña Main.' },
  { brand: 'Toshiba / Dynabook', setup: 'F2', boot: 'F12', note: 'En modelos viejos mantener F1/Esc al encender.' },
  { brand: 'Huawei / Honor', setup: 'F2', boot: 'F12', note: 'Tecla rápida F10 suele abrir restauración.' },
  { brand: 'Samsung', setup: 'F2', boot: 'F10', note: 'Desactivar Fast BIOS Mode si no lee USB.' },
  { brand: 'Microsoft Surface', setup: 'Volumen + y Power', boot: 'Volumen − y Power', note: 'Mantener hasta ver el logotipo Surface.' },
];

const BIOS_SETTINGS = [
  {
    name: 'Boot Mode (UEFI vs Legacy / CSM)',
    recommended: 'UEFI (sin CSM)',
    when: 'Windows 10/11 en discos GPT modernos.',
    impact: 'Si instalas en Legacy con disco MBR no podrás activar Secure Boot ni pasar a Windows 11.',
  },
  {
    name: 'Boot Priority / Boot Order',
    recommended: 'SSD Sistema #1 (USB solo al instalar)',
    when: 'Al formatear usar mejor el Boot Menu temporal (F8/F11/F12).',
    impact: 'Evita dejar el USB como arranque fijo y sufrir bucles de reinicio.',
  },
  {
    name: 'Secure Boot',
    recommended: 'Enabled (Activado)',
    when: 'Requisito obligatorio para Windows 11 y juegos con anti-cheat.',
    impact: 'Algunas utilerías antiguas requieren desactivarlo temporalmente.',
  },
  {
    name: 'TPM 2.0 (Intel PTT / AMD fTPM)',
    recommended: 'Enabled (Activado)',
    when: 'Requisito de seguridad de Windows 11 y cifrado BitLocker.',
    impact: 'Si actualizas BIOS o haces Clear CMOS, revisa que no se haya desactivado.',
  },
  {
    name: 'SATA Mode (AHCI vs RAID / Intel VMD)',
    recommended: 'AHCI (o VMD con driver IRST)',
    when: 'Al instalar Windows en laptops Intel 11va gen o superior.',
    impact: 'Si VMD está activo sin controlador, el instalador dirá "No se encontraron unidades".',
  },
  {
    name: 'Virtualización (Intel VT-x / AMD SVM)',
    recommended: 'Enabled (Activado)',
    when: 'Necesario para VirtualBox, Hyper-V, WSL2 y emuladores Android.',
    impact: 'Viene desactivado de fábrica en muchas placas madre.',
  },
  {
    name: 'XMP / DOCP / EXPO',
    recommended: 'Profile 1 (solo con RAM compatible)',
    when: 'Aprovechar la velocidad real (MHz) de memorias DDR4/DDR5.',
    impact: 'Si causa pantallazos azules o no da video, desactivar o hacer Clear CMOS.',
  },
  {
    name: 'Fast Boot',
    recommended: 'Disabled al dar mantenimiento',
    when: 'Durante instalación de SO o diagnóstico.',
    impact: 'Cuando está activo salta la inicialización USB y dificulta entrar con F2/Del.',
  },
];

const POST_DIAGNOSTICS = [
  { led: 'CPU (Rojo)', meaning: 'Fallo o falta de alimentación del procesador.', check: 'Cable ATX 4/8 pines, pines doblados, disipador y BIOS incompatible.' },
  { led: 'DRAM (Ámbar)', meaning: 'Memoria RAM no detectada o error de entrenamiento.', check: 'Reinsertar RAM, limpiar contactos, probar 1 módulo en ranura A2.' },
  { led: 'VGA (Blanco)', meaning: 'Sin respuesta de tarjeta de video o monitor.', check: 'Conectar HDMI a GPU dedicada (no placa), revisar cable PCIe de poder.' },
  { led: 'BOOT (Verde)', meaning: 'Enciende pero no encuentra sistema operativo válido.', check: 'Revisar SSD/HDD en BIOS, orden de arranque o MBR/GPT dañado.' },
];

const WIN_COMPARE = [
  { label: 'Firmware', w7: 'Legacy BIOS (o UEFI CSM)', w81: 'Legacy / UEFI', w10: 'UEFI (recomendado) / Legacy', w11: 'UEFI obligatorio' },
  { label: 'Esquema de disco', w7: 'MBR (o GPT con UEFI)', w81: 'MBR / GPT', w10: 'GPT (recomendado) / MBR', w11: 'GPT obligatorio' },
  { label: 'TPM', w7: 'No requerido', w81: 'No requerido', w10: 'No requerido (opcional)', w11: 'TPM 2.0 obligatorio' },
  { label: 'Secure Boot', w7: 'No compatible', w81: 'Opcional', w10: 'Opcional (recomendado)', w11: 'Compatible y requerido' },
  { label: 'RAM mínima / ideal', w7: '2 GB / 4 GB', w81: '2 GB / 4 GB', w10: '4 GB / 8 – 16 GB', w11: '4 GB / 8 – 16 GB' },
  { label: 'Almacenamiento', w7: '20 GB HDD/SSD', w81: '20 GB HDD/SSD', w10: '32 GB (ideal SSD 256 GB+)', w11: '64 GB (ideal NVMe 512 GB+)' },
  { label: 'Estado de uso', w7: 'Sin soporte (solo legado/VM)', w81: 'Sin soporte (solo legado/VM)', w10: 'Soporte extendido / legado', w11: 'Vigente (actualizaciones activas)' },
];

const WIN_INSTALL_PHASES = [
  {
    phase: 'Fase 1',
    title: 'Auditoría previa y respaldo obligatorio',
    detail: 'Antes de formatear, documenta hardware, edición de Windows y respalda los archivos del cliente.',
    items: [
      'Confirmar carpeta C:\\Users\\<usuario> (Escritorio, Documentos, Descargas, Imágenes y Favoritos).',
      'Anotar edición exacta (Home, Pro, Single Language) para reinstalar la misma y que active sola.',
      'Descargar previamente en una carpeta del USB los drivers de Red/Wi-Fi e Intel VMD/IRST (si es laptop Intel 11va gen+).',
    ],
  },
  {
    phase: 'Fase 2',
    title: 'Ajuste de BIOS/UEFI para instalación limpia',
    detail: 'Prepara el firmware antes de conectar la memoria USB multiboot.',
    items: [
      'Verificar modo UEFI (desactivar CSM/Legacy en equipos modernos).',
      'Confirmar fecha/hora correcta, TPM 2.0 (PTT/fTPM) y Secure Boot habilitados para Windows 11.',
      'Desactivar temporalmente Fast Boot si no detecta la tecla de Boot Menu.',
    ],
  },
  {
    phase: 'Fase 3',
    title: 'Arranque por Boot Menu e idioma inicial',
    detail: 'Usa la tecla temporal de arranque en lugar de alterar permanentemente el Boot Order.',
    items: [
      'Pulsar F8/F9/F11/F12 (según marca) al encender y elegir "UEFI: <Tu memoria USB>".',
      'En Ventoy, seleccionar la ISO oficial de Windows 10 u 11 (64 bits).',
      'Elegir Idioma: Español (México), Formato de hora y moneda: Español (México), Teclado: Latinoamérica.',
    ],
  },
  {
    phase: 'Fase 4',
    title: 'Clave de producto y tipo de instalación',
    detail: 'Decide correctamente entre Actualización o Instalación Personalizada.',
    items: [
      'Si la PC traía licencia OEM en BIOS, pulsa "No tengo clave de producto" y se activará al conectarse a internet.',
      'Selecciona la edición exacta que corresponde al equipo (Home Single Language vs Home vs Pro).',
      'Elige SIEMPRE "Personalizada: instalar solo Windows (avanzado)" para instalaciones limpias.',
    ],
  },
  {
    phase: 'Fase 5',
    title: 'Particionado limpio del disco (paso crítico)',
    detail: 'Verifica qué disco es el SSD/NVMe correcto antes de eliminar particiones.',
    items: [
      'Si hay dos discos (SSD + HDD de datos), desconecta físicamente el de datos o confirma el tamaño en GB antes de borrar.',
      'En disco nuevo/limpio de práctica: elimina las particiones viejas del Disco 0 hasta ver "Espacio sin asignar".',
      'Opcional pro: crea la partición del sistema (ej. 150–250 GB) y deja el resto para D: DATOS, o deja que Windows cree EFI + MSR + C: + Recuperación y divide luego en diskmgmt.msc.',
    ],
  },
  {
    phase: 'Fase 6',
    title: 'Copia de archivos y primer reinicio',
    detail: 'Evita el error clásico de volver a empezar la instalación en bucle.',
    items: [
      'Espera a que complete "Preparando archivos para instalación", características y actualizaciones.',
      'Cuando aparezca "Windows necesita reiniciarse" (10 s), RETIRA la memoria USB justo al ponerse la pantalla en negro.',
      'Permite 1 o 2 reinicios automáticos sin apagar el equipo ni desconectar laptop de la corriente.',
    ],
  },
  {
    phase: 'Fase 7',
    title: 'Configuración inicial OOBE (Windows 10 / 11)',
    detail: 'Configura la sesión de forma limpia, privada y sin publicidad innecesaria.',
    items: [
      'Confirmar región México, teclado Latinoamérica y omitir distribución secundaria.',
      'Si no hay red o deseas crear cuenta local de práctica en Windows 11, abre consola con Shift + F10 y ejecuta: OOBE\\BYPASSNRO.',
      'Desactivar privacidad opcional: ubicación para apps, anuncios personalizados, diagnósticos opcionales e historial.',
    ],
  },
  {
    phase: 'Fase 8',
    title: 'Post-instalación y entrega profesional',
    detail: 'Deja el equipo actualizado, particionado y listo para entregar al cliente.',
    items: [
      'Ejecutar Windows Update hasta no dejar pendientes y luego instalar drivers en orden: Chipset → Red → Video → Audio.',
      'Verificar Administrador de dispositivos (sin triángulos amarillos) y confirmar activación digital en Configuración.',
      'Crear partición D: DATOS (si aplica), punto de restauración inicial e instalar programas esenciales con Ninite.',
    ],
  },
];

const WIN_TROUBLESHOOT = [
  {
    error: '“No se encontraron unidades” (laptops Intel 11va–14va gen)',
    cause: 'Controlador Intel VMD / RST activo en BIOS.',
    fix: 'Carga el driver Intel IRST descomprimido desde tu USB con “Cargar controlador”, o desactiva Intel VMD Controller en BIOS.',
  },
  {
    error: '“Windows no se puede instalar en este disco (MBR / GPT)”',
    cause: 'La USB arrancó en modo UEFI pero el disco es MBR (o viceversa).',
    fix: 'Reinicia arrancando en el modo correcto; si el disco NO tiene datos y deseas limpiarlo por completo, abre Shift + F10 → diskpart → list disk → select disk 0 → clean → convert gpt.',
  },
  {
    error: '“Este equipo no puede ejecutar Windows 11”',
    cause: 'TPM 2.0 (fTPM/PTT), Secure Boot o UEFI desactivados.',
    fix: 'Activa UEFI, Secure Boot y TPM 2.0 en BIOS y verifica con la app Comprobación de estado del equipo (PC Health Check).',
  },
  {
    error: '“El instalador vuelve a empezar desde el principio”',
    cause: 'La memoria USB siguió conectada como primera prioridad de arranque.',
    fix: 'Apaga o reinicia, retira la memoria USB inmediatamente y permite que arranque desde Windows Boot Manager en el SSD.',
  },
  {
    error: '“Windows 11 no deja avanzar sin internet / Wi-Fi”',
    cause: 'Falta driver de red o el asistente exige cuenta Microsoft.',
    fix: 'Conecta cable Ethernet o abre Shift + F10, escribe OOBE\\BYPASSNRO y pulsa Enter; al reiniciar aparecerá “No tengo Internet”.',
  },
  {
    error: '“No sale la Ñ o los símbolos salen cambiados”',
    cause: 'Se seleccionó teclado Estados Unidos o España en vez de Latinoamérica.',
    fix: 'Configuración → Hora e idioma → Idioma y región → Español (México) → Opciones → Agregar teclado Latinoamérica y quitar el anterior.',
  },
];

const CMD_SNIPPETS = [
  { label: 'Abrir consola en instalador Windows', cmd: 'Shift + F10', note: 'Funciona desde la primera pantalla de idioma.' },
  { label: 'Ver discos y limpiar disco vacío a GPT', cmd: 'diskpart -> list disk -> select disk 0 -> clean -> convert gpt', note: '¡Borra todo el disco seleccionado! Confirmar tamaño antes.' },
  { label: 'Omitir internet / crear cuenta local en Win 11', cmd: 'OOBE\\BYPASSNRO', note: 'Reinicia automáticamente al asistente con opción sin red.' },
  { label: 'Ver clave OEM grabada en BIOS/UEFI', cmd: 'powershell "(Get-WmiObject -query \'select * from SoftwareLicensingService\').OA3xOriginalProductKey"', note: 'Útil antes de formatear equipos con licencia de fábrica.' },
  { label: 'Comprobar si disco es MBR o GPT y BIOS/UEFI', cmd: 'msinfo32', note: 'Buscar "Modo de BIOS: UEFI o Heredado".' },
  { label: 'Convertir MBR a GPT sin borrar datos (avanzado)', cmd: 'mbr2gpt /validate /allowFullOS', note: 'Ejecutar primero /validate; solo si aprueba usar /convert.' },
  { label: 'Abrir Administrador de discos / dispositivos', cmd: 'diskmgmt.msc  |  devmgmt.msc', note: 'Desde Ejecutar (Win + R).' },
];

const CopyChip: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-[10px] font-mono text-[#3C505A] hover:text-[#0F766E] cursor-pointer shrink-0 print:hidden"
      title="Copiar comando"
    >
      {copied ? <Check className="w-3 h-3 text-[#0F766E]" /> : <Copy className="w-3 h-3" />}
      <span>{copied ? 'Copiado' : 'Copiar'}</span>
    </button>
  );
};

export const ReparacionPcDeepGuides: React.FC<Props> = ({ moduleNumber }) => {
  const [brandQuery, setBrandQuery] = useState('');
  const [osTab, setOsTab] = useState<'pasos' | 'requisitos' | 'errores' | 'comandos'>('pasos');
  const [checkedPhases, setCheckedPhases] = useState<string[]>([]);

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return BIOS_KEYS;
    return BIOS_KEYS.filter(
      (b) =>
        b.brand.toLowerCase().includes(q) ||
        b.setup.toLowerCase().includes(q) ||
        b.boot.toLowerCase().includes(q)
    );
  }, [brandQuery]);

  const togglePhase = (phase: string) => {
    setCheckedPhases((prev) =>
      prev.includes(phase) ? prev.filter((p) => p !== phase) : [...prev, phase]
    );
  };

  if (moduleNumber === 3) {
    return (
      <section className="space-y-4">
        {/* Buscador de teclas BIOS */}
        <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
          <div className="px-5 py-3.5 bg-[#14232E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-[#5EEAD4]" />
              <h3 className="text-sm font-bold">
                Guía Rápida de Laboratorio · Teclas BIOS/UEFI y Boot Menu por Marca
              </h3>
            </div>
            <label className="relative flex items-center print:hidden">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5" />
              <input
                type="text"
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
                placeholder="Buscar marca (HP, Dell, Asus...)"
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#22394A] border border-[#355166] text-xs text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#5EEAD4] w-full sm:w-56"
              />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F6F4] border-b border-[#DCE3E5] text-[#4C6069] font-mono text-[10px] uppercase">
                <tr>
                  <th className="px-4 py-2.5">Fabricante</th>
                  <th className="px-4 py-2.5">Entrar a BIOS / UEFI</th>
                  <th className="px-4 py-2.5">Boot Menu Temporal</th>
                  <th className="px-4 py-2.5">Nota técnica de aula</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F2]">
                {filteredBrands.map((b) => (
                  <tr key={b.brand} className="hover:bg-[#F7FAFA]">
                    <td className="px-4 py-2.5 font-semibold text-[#14232E]">{b.brand}</td>
                    <td className="px-4 py-2.5 font-mono text-[#0F766E] font-bold">{b.setup}</td>
                    <td className="px-4 py-2.5 font-mono text-[#14232E]">{b.boot}</td>
                    <td className="px-4 py-2.5 text-[#4C6069]">{b.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 bg-[#EBF4F3] border-t border-[#C6DCDA] text-xs text-[#14232E]">
            <span className="font-semibold text-[#0F766E]">Tip universal desde Windows 10/11: </span>
            Mantén presionada la tecla <span className="font-mono font-semibold">Shift</span> al pulsar{' '}
            <span className="font-semibold">Reiniciar</span> → Solucionar problemas → Opciones avanzadas →{' '}
            <span className="font-semibold">Configuración de firmware UEFI</span>.
          </div>
        </div>

        {/* Mapa de opciones críticas BIOS/UEFI */}
        <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
          <div className="px-5 py-3 bg-[#EBF2F1] border-b border-[#D4DCDE] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0F766E]" />
            <h3 className="text-sm font-bold text-[#14232E]">
              Ajustes críticos del BIOS/UEFI (qué mover y qué no)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4">
            {BIOS_SETTINGS.map((opt) => (
              <div key={opt.name} className="rounded-lg border border-[#DCE3E5] bg-[#F8FAFA] p-3.5 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-xs font-bold text-[#14232E]">{opt.name}</h4>
                  <span className="font-mono text-[10px] font-semibold text-[#0F766E] bg-[#E6F4F1] px-2 py-0.5 rounded">
                    {opt.recommended}
                  </span>
                </div>
                <p className="text-[11px] text-[#3C505A]">
                  <span className="font-semibold">Cuándo usarlo:</span> {opt.when}
                </p>
                <p className="text-[11px] text-[#78350F]">
                  <span className="font-semibold">Precaución:</span> {opt.impact}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* EZ Debug LEDs */}
        <div className="rounded-xl border border-[#EED297] bg-[#FFFBF2] overflow-hidden">
          <div className="px-5 py-3 bg-[#FEF4DC] border-b border-[#F0DCAA] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#B45309]" />
            <h3 className="text-sm font-bold text-[#92400E]">
              Diagnóstico rápido sin pantalla · LEDs EZ Debug de la tarjeta madre
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4">
            {POST_DIAGNOSTICS.map((d) => (
              <div key={d.led} className="rounded-lg bg-white border border-[#F0DCAA] p-3">
                <p className="font-mono text-xs font-bold text-[#B45309]">{d.led}</p>
                <p className="text-xs font-semibold text-[#14232E] mt-1">{d.meaning}</p>
                <p className="text-[11px] text-[#4C6069] mt-1.5 leading-snug">{d.check}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (moduleNumber === 5) {
    return (
      <section className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* MBR vs GPT */}
          <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
            <div className="px-5 py-3 bg-[#14232E] text-white flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-[#5EEAD4]" />
              <h3 className="text-sm font-bold">Comparativa clave · MBR (Legacy) vs GPT (UEFI)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F6F4] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                  <tr>
                    <th className="px-4 py-2">Característica</th>
                    <th className="px-4 py-2">MBR (Antiguo)</th>
                    <th className="px-4 py-2 text-[#0F766E]">GPT (Moderno)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1F2]">
                  <tr><td className="px-4 py-2 font-semibold">Tamaño máx. disco</td><td className="px-4 py-2">2 TB</td><td className="px-4 py-2 font-semibold text-[#0F766E]">Hasta 9.4 ZB</td></tr>
                  <tr><td className="px-4 py-2 font-semibold">Particiones primarias</td><td className="px-4 py-2">Máx. 4</td><td className="px-4 py-2 font-semibold text-[#0F766E]">Hasta 128 en Windows</td></tr>
                  <tr><td className="px-4 py-2 font-semibold">Firmware asociado</td><td className="px-4 py-2">BIOS Legacy / CSM</td><td className="px-4 py-2 font-semibold text-[#0F766E]">UEFI</td></tr>
                  <tr><td className="px-4 py-2 font-semibold">Secure Boot / Win 11</td><td className="px-4 py-2">No compatible</td><td className="px-4 py-2 font-semibold text-[#0F766E]">Compatible y obligatorio</td></tr>
                  <tr><td className="px-4 py-2 font-semibold">Respaldo de tabla</td><td className="px-4 py-2">Solo al inicio</td><td className="px-4 py-2 font-semibold text-[#0F766E]">Copia redundante al final</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Rufus vs Ventoy vs Media Creation Tool */}
          <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
            <div className="px-5 py-3 bg-[#EBF2F1] border-b border-[#D4DCDE] flex items-center gap-2">
              <Usb className="w-4 h-4 text-[#0F766E]" />
              <h3 className="text-sm font-bold text-[#14232E]">¿Cuál herramienta usar? · Guía del taller</h3>
            </div>
            <div className="p-4 space-y-2.5 text-xs">
              <div className="rounded-lg border border-[#C6DCDA] bg-[#F4FAF9] p-3">
                <p className="font-bold text-[#0F766E]">Ventoy (Recomendada para el técnico)</p>
                <p className="text-[#3C505A] mt-0.5">Una sola USB de 32–64 GB con múltiples ISOs (Windows 10, 11, Ubuntu, Hiren’s BootCD PE, MemTest86). Se instala una vez y solo copias archivos `.iso`.</p>
              </div>
              <div className="rounded-lg border border-[#DCE3E5] bg-[#F8FAFA] p-3">
                <p className="font-bold text-[#14232E]">Rufus (Casos especiales y Windows To Go)</p>
                <p className="text-[#3C505A] mt-0.5">Ideal para crear Windows portátil en SSD externo, USB individual para un cliente o personalizar opciones de instalación de Windows 11.</p>
              </div>
              <div className="rounded-lg border border-[#DCE3E5] bg-[#F8FAFA] p-3">
                <p className="font-bold text-[#14232E]">Media Creation Tool (Descarga oficial Microsoft)</p>
                <p className="text-[#3C505A] mt-0.5">La forma más segura de bajar una ISO limpia y actualizada de Windows 10 u 11 directo de servidores Microsoft.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Checklist Kit USB Multiboot */}
        <div className="rounded-xl border border-[#BBD6D3] bg-[#F4FAF9] p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold mb-2">
            Kit de imágenes recomendadas dentro de tu USB Ventoy (64 GB)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {[
              { name: 'Windows 11 (x64)', use: 'Equipos modernos (2019 en adelante)' },
              { name: 'Windows 10 (x64)', use: 'Equipos intermedios y compatibilidad' },
              { name: 'Ubuntu Live / Linux', use: 'Rescate de archivos si Windows no inicia' },
              { name: 'Hiren’s BootCD PE / MemTest86', use: 'Diagnóstico de RAM, disco y arranque' },
            ].map((item) => (
              <div key={item.name} className="rounded-lg bg-white border border-[#C6DCDA] p-3">
                <p className="font-bold text-[#14232E]">{item.name}</p>
                <p className="text-[11px] text-[#4C6069] mt-0.5">{item.use}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (moduleNumber === 6) {
    return (
      <section className="rounded-2xl border border-[#BBD6D3] bg-white overflow-hidden">
        <div className="px-5 py-4 bg-[#14232E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5EEAD4] font-semibold">
              Manual paso a paso · Especialidad práctica
            </p>
            <h3 className="text-base sm:text-lg font-bold mt-0.5">
              Guía Completa de Instalación Limpia de Windows (7, 8.1, 10 y 11)
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5 print:hidden">
            {[
              { id: 'pasos', label: '8 Fases' },
              { id: 'requisitos', label: 'Win 7/8.1/10/11' },
              { id: 'errores', label: 'Errores comunes' },
              { id: 'comandos', label: 'Comandos Shift+F10' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOsTab(t.id as typeof osTab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  osTab === t.id
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#22394A] text-[#CBD5E1] hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {osTab === 'pasos' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C6069] mb-1">
                <span>Marca cada fase durante la práctica real en laboratorio para llevar control del equipo formateado.</span>
                <span className="font-mono font-semibold text-[#0F766E]">
                  {checkedPhases.length}/{WIN_INSTALL_PHASES.length} completadas
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {WIN_INSTALL_PHASES.map((ph) => {
                  const done = checkedPhases.includes(ph.phase);
                  return (
                    <article
                      key={ph.phase}
                      className={`rounded-xl border p-4 transition-colors ${
                        done ? 'border-[#86C9B8] bg-[#F2FAF7]' : 'border-[#D4DCDE] bg-[#F9FBFA]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#0F766E]">
                            {ph.phase}
                          </span>
                          <h4 className="text-sm font-bold text-[#14232E] mt-0.5">{ph.title}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => togglePhase(ph.phase)}
                          className="text-[#0F766E] hover:opacity-80 cursor-pointer shrink-0 print:hidden"
                          aria-label={`Marcar ${ph.phase}`}
                        >
                          {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 text-[#94A3B8]" />}
                        </button>
                      </div>
                      <p className="text-xs text-[#4C6069] mt-1">{ph.detail}</p>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#14232E]">
                        {ph.items.map((it) => (
                          <li key={it} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] mt-1.5 shrink-0" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {osTab === 'requisitos' && (
            <div className="space-y-3">
              <p className="text-xs text-[#4C6069]">
                Usa esta tabla antes de elegir qué versión instalar según la antigüedad del equipo del cliente:
              </p>
              <div className="overflow-x-auto rounded-lg border border-[#D4DCDE]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F5F6F4] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                    <tr>
                      <th className="px-4 py-2.5">Requisito</th>
                      <th className="px-4 py-2.5">Windows 7</th>
                      <th className="px-4 py-2.5">Windows 8.1</th>
                      <th className="px-4 py-2.5">Windows 10</th>
                      <th className="px-4 py-2.5 text-[#0F766E]">Windows 11</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF1F2]">
                    {WIN_COMPARE.map((row) => (
                      <tr key={row.label} className="hover:bg-[#F7FAFA]">
                        <td className="px-4 py-2.5 font-semibold text-[#14232E]">{row.label}</td>
                        <td className="px-4 py-2.5 text-[#4C6069]">{row.w7}</td>
                        <td className="px-4 py-2.5 text-[#4C6069]">{row.w81}</td>
                        <td className="px-4 py-2.5 text-[#14232E]">{row.w10}</td>
                        <td className="px-4 py-2.5 font-medium text-[#0F766E]">{row.w11}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rounded-lg bg-[#FEF8E8] border border-[#F0D399] px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#78350F]">
                <ShieldCheck className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <span>
                  <span className="font-semibold">Nota de seguridad profesional:</span> Windows 7 y 8.1 se enseñan solo para soporte en equipos antiguos o máquinas virtuales sin conexión bancaria ni datos sensibles.
                </span>
              </div>
            </div>
          )}

          {osTab === 'errores' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {WIN_TROUBLESHOOT.map((err) => (
                <div key={err.error} className="rounded-xl border border-[#EED297] bg-[#FFFBF2] p-4 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <Wrench className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                    <h4 className="text-xs font-bold text-[#92400E]">{err.error}</h4>
                  </div>
                  <p className="text-[11px] text-[#78350F]">
                    <span className="font-semibold">Causa:</span> {err.cause}
                  </p>
                  <p className="text-xs text-[#14232E] bg-white rounded-lg border border-[#F0DCAA] px-3 py-2">
                    <span className="font-semibold text-[#0F766E]">Solución: </span>
                    {err.fix}
                  </p>
                </div>
              ))}
            </div>
          )}

          {osTab === 'comandos' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-[#4C6069] mb-1">
                <Terminal className="w-4 h-4 text-[#0F766E]" />
                <span>Atajos y comandos esenciales que todo técnico domina al instalar Windows:</span>
              </div>
              {CMD_SNIPPETS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-[#D4DCDE] bg-[#F7F9F9] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#14232E]">{s.label}</p>
                    <p className="font-mono text-xs text-[#0F766E] mt-0.5 break-all">{s.cmd}</p>
                    <p className="text-[11px] text-[#5C707A] mt-0.5">{s.note}</p>
                  </div>
                  <CopyChip text={s.cmd} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return null;
};
