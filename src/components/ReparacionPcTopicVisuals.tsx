import React from 'react';
import {
  Activity,
  Cpu,
  Database,
  DownloadCloud,
  Gauge,
  HardDrive,
  Laptop,
  Layers,
  Lock,
  MonitorCheck,
  ShieldCheck,
  Store,
  Trash2,
  Usb,
  Wrench,
} from 'lucide-react';

interface Props {
  subtopicCode: string;
  title: string;
}

interface SpecCard {
  label: string;
  items: { k: string; v: string }[];
  icon: React.ReactNode;
  accent?: 'teal' | 'amber' | 'slate';
}

const TOPIC_SPECS: Record<string, SpecCard> = {
  '1.1': {
    label: 'Ciclo de procesamiento y bloques del computador',
    icon: <Cpu className="w-4 h-4" />,
    items: [
      { k: 'Entrada', v: 'Teclado · Mouse · Micrófono' },
      { k: 'Proceso', v: 'CPU (Aritmética y control)' },
      { k: 'Memoria temporal', v: 'RAM (rápida y volátil)' },
      { k: 'Almacenamiento', v: 'SSD / NVMe / HDD (permanente)' },
    ],
  },
  '1.3': {
    label: 'Secuencia de seguridad eléctrica y ESD antes de abrir',
    icon: <ShieldCheck className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: '1. Desconectar', v: 'Cable AC y periféricos USB' },
      { k: '2. Descargar', v: 'Botón Power sostenido 10 s' },
      { k: '3. Pulsera ESD', v: 'Sujeta a chasis metálico sin pintar' },
      { k: '4. Documentar', v: 'Foto previa de cables internos' },
    ],
  },
  '2.1': {
    label: 'Orden seguro de desarme (de afuera hacia adentro)',
    icon: <Wrench className="w-4 h-4" />,
    items: [
      { k: 'Fase 1', v: 'Tapa lateral y cables de datos/energía' },
      { k: 'Fase 2', v: 'Tarjeta GPU, discos y módulos RAM' },
      { k: 'Fase 3', v: 'Disipador térmico y procesador' },
      { k: 'Fase 4', v: 'Placa madre y fuente de poder ATX' },
    ],
  },
  '2.3': {
    label: 'Comparativa rápida: Intel LGA vs AMD AM4 / AM5',
    icon: <Cpu className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: 'Intel (LGA)', v: 'Pines delicados en el socket de la placa' },
      { k: 'AMD AM4 (PGA)', v: 'Pines delicados en el procesador' },
      { k: 'AMD AM5 (LGA)', v: 'Pines en la placa madre (DDR5)' },
      { k: 'Pasta térmica', v: 'Tamaño de un chícharo al centro' },
    ],
  },
  '3.1': {
    label: 'Mapa funcional de la tarjeta madre (motherboard)',
    icon: <Layers className="w-4 h-4" />,
    items: [
      { k: 'Socket + VRM', v: 'Asiento y regulación de voltaje CPU' },
      { k: 'DIMM (RAM)', v: 'Ranuras Dual Channel (A2 / B2)' },
      { k: 'PCIe x16 / x1', v: 'GPU dedicada y tarjetas de expansión' },
      { k: 'Pila CR2032', v: 'Hora, fecha y ajustes del BIOS' },
    ],
  },
  '3.2': {
    label: 'Teclas de acceso al BIOS / UEFI por fabricante',
    icon: <MonitorCheck className="w-4 h-4" />,
    items: [
      { k: 'Asus / Gigabyte / MSI', v: 'Supr (Del) o F2' },
      { k: 'HP', v: 'F10 o Esc (Startup Menu)' },
      { k: 'Dell / Lenovo', v: 'F2 (Setup) o F12 (Boot Menu)' },
      { k: 'Guardar cambios', v: 'Tecla F10 → Yes / Enter' },
    ],
  },
  '3.3': {
    label: 'Métodos seguros para eliminar contraseña BIOS',
    icon: <Lock className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: 'Batería CR2032', v: 'Sin cable AC, retirar 3–5 min' },
      { k: 'Jumper CLR_CMOS', v: 'Mover pines 1-2 a 2-3 por 10 s' },
      { k: 'Laptops modernas', v: 'Requieren soporte oficial autorizado' },
      { k: 'Post-reset', v: 'Volver a ajustar fecha, hora y Boot' },
    ],
  },
  '3.4': {
    label: 'PC Building Simulator 2 Demo · Práctica virtual',
    icon: <Laptop className="w-4 h-4" />,
    items: [
      { k: 'Objetivo', v: 'Ensamblar sin riesgo de dañar piezas' },
      { k: 'Compatibilidad', v: 'Verificar socket, RAM y wattage PSU' },
      { k: 'Cableado', v: 'Revisar 24 pines, CPU 8 pines y F_PANEL' },
      { k: 'Validación', v: 'Arrancar PC virtual y ejecutar prueba' },
    ],
  },
  '4.1': {
    label: 'Comparativa de unidades de almacenamiento',
    icon: <HardDrive className="w-4 h-4" />,
    items: [
      { k: 'HDD (3.5" / 2.5")', v: '100–150 MB/s · Económico p/ respaldo' },
      { k: 'SSD SATA 2.5"', v: '~550 MB/s · Compatible con casi todo' },
      { k: 'SSD M.2 SATA', v: '~550 MB/s · Formato compacto (B+M)' },
      { k: 'SSD M.2 NVMe', v: '2,000–7,000+ MB/s · PCIe ultra rápido' },
    ],
  },
  '4.3': {
    label: 'Instalación de placa adaptadora PCIe a M.2 NVMe',
    icon: <HardDrive className="w-4 h-4" />,
    items: [
      { k: 'Ranura ideal', v: 'PCIe x4 / x8 / x16 libre' },
      { k: 'Montaje SSD', v: 'Fijar NVMe 2280 con separador' },
      { k: 'Bracket trasero', v: 'Atornillar firme al gabinete' },
      { k: 'Nota de arranque', v: 'Verificar en BIOS si permite boot' },
    ],
  },
  '4.4': {
    label: 'Limpieza segura de tarjeta madre',
    icon: <Wrench className="w-4 h-4" />,
    items: [
      { k: 'Polvo suelto', v: 'Sopladora + brocha antiestática' },
      { k: 'Ventiladores', v: 'Detener aspas antes de soplar aire' },
      { k: 'Contactos RAM/GPU', v: 'Alcohol isopropílico 99% o borrador' },
      { k: 'Inspección', v: 'Buscar capacitores inflados u óxido' },
    ],
  },
  '4.5': {
    label: 'Mantenimiento preventivo de fuente de poder ATX',
    icon: <ShieldCheck className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: 'Seguridad', v: 'NO abrir carcasa metálica en aula' },
      { k: 'Rejillas', v: 'Expulsar pelusa con ráfagas cortas' },
      { k: 'Aspas', v: 'Trabar ventilador al aplicar aire' },
      { k: 'Conectores', v: 'Revisar pines quemados o flojos' },
    ],
  },
  '5.1': {
    label: 'Fundamentos de sistemas operativos y arranque',
    icon: <Layers className="w-4 h-4" />,
    items: [
      { k: 'Arquitectura', v: 'x86 (32 bits) vs x64 (64 bits)' },
      { k: 'Tabla partición', v: 'MBR (Legacy) vs GPT (UEFI)' },
      { k: 'Licenciamiento', v: 'OEM (equipo) vs Retail (transferible)' },
      { k: 'Ejemplos', v: 'Windows · Linux (Ubuntu) · macOS' },
    ],
  },
  '5.2': {
    label: 'Descarga oficial y segura de imágenes ISO',
    icon: <DownloadCloud className="w-4 h-4" />,
    items: [
      { k: 'Portal oficial', v: 'microsoft.com/software-download' },
      { k: 'Verificación', v: 'Candado HTTPS activo en navegador' },
      { k: 'Windows 10/11', v: 'Media Creation Tool → archivo .ISO' },
      { k: 'Office', v: 'Descarga oficial vinculada a cuenta' },
    ],
  },
  '5.3': {
    label: 'Estructura de memoria USB Multiboot con Ventoy',
    icon: <Usb className="w-4 h-4" />,
    items: [
      { k: 'Capacidad ideal', v: 'USB 32 GB – 64 GB (USB 3.0+)' },
      { k: 'Partición VTOYEFI', v: 'Arranque oculto UEFI / Legacy' },
      { k: 'Partición ISOs', v: 'Copiar Win10, Win11 y Linux Live' },
      { k: 'Ventaja', v: '1 sola USB para todas tus instalaciones' },
    ],
  },
  '6.2': {
    label: 'Windows 10 portátil en USB / SSD externa (To Go)',
    icon: <Usb className="w-4 h-4" />,
    items: [
      { k: 'Medio óptimo', v: 'SSD externo USB 3.0 / Tipo-C' },
      { k: 'Herramienta', v: 'Rufus → Opción Windows To Go' },
      { k: 'Esquema', v: 'GPT (UEFI) para PCs modernas' },
      { k: 'Uso en taller', v: 'Diagnóstico sin tocar disco cliente' },
    ],
  },
  '6.3': {
    label: 'Esquema recomendado de particiones (diskmgmt.msc)',
    icon: <Database className="w-4 h-4" />,
    items: [
      { k: 'EFI (~260 MB)', v: 'Archivos de arranque del sistema' },
      { k: 'C: Sistema (NTFS)', v: 'Windows y programas instalados' },
      { k: 'D: DATOS (NTFS)', v: 'Documentos y respaldos del cliente' },
      { k: 'FAT32 / exFAT', v: 'Uso en memorias USB compatibles' },
    ],
  },
  '7.1': {
    label: 'Reglas de configuración para Oracle VirtualBox',
    icon: <Layers className="w-4 h-4" />,
    items: [
      { k: 'Memoria RAM', v: 'Máximo 50% de la RAM física real' },
      { k: 'Procesador', v: '2 núcleos CPU (VT-x / SVM activo)' },
      { k: 'Disco VDI', v: '40 GB dinámico recomendado' },
      { k: 'Snapshots', v: 'Instantánea limpia para restaurar' },
    ],
  },
  '7.2': {
    label: 'Despliegue de Windows 10 en máquina virtual',
    icon: <MonitorCheck className="w-4 h-4" />,
    items: [
      { k: '1. Montar ISO', v: 'Almacenamiento → Unidad óptica' },
      { k: '2. Instalar SO', v: 'Configuración regional y updates' },
      { k: '3. Guest Additions', v: 'Pantalla completa y portapapeles' },
      { k: '4. Snapshot Base', v: 'Punto limpio listo para pruebas' },
    ],
  },
  '7.3': {
    label: 'Orden profesional para instalar drivers oficiales',
    icon: <Cpu className="w-4 h-4" />,
    items: [
      { k: '1. Chipset', v: 'Estabilidad de placa y buses USB' },
      { k: '2. Red / Wi-Fi', v: 'Habilitar internet y Windows Update' },
      { k: '3. Video (GPU)', v: 'Intel / AMD / Nvidia oficial' },
      { k: '4. Audio y extras', v: 'Validar en devmgmt.msc sin alertas' },
    ],
  },
  '8.1': {
    label: 'Línea base de rendimiento antes de optimizar',
    icon: <Gauge className="w-4 h-4" />,
    items: [
      { k: 'Espacio libre C:', v: 'Mínimo 15–20% disponible' },
      { k: 'RAM en reposo', v: 'Registrar en Administrador de tareas' },
      { k: 'Inicio de apps', v: 'Contar programas en arranque' },
      { k: 'Respaldo previo', v: 'Crear punto de restauración' },
    ],
  },
  '8.2': {
    label: 'MSCONFIG + CCleaner de forma segura',
    icon: <Gauge className="w-4 h-4" />,
    items: [
      { k: 'MSCONFIG', v: 'Marcar "Ocultar servicios Microsoft"' },
      { k: 'Inicio', v: 'Deshabilitar apps innecesarias' },
      { k: 'CCleaner', v: 'Limpiar caché y temporales' },
      { k: 'Precaución', v: 'No borrar contraseñas del cliente' },
    ],
  },
  '8.3': {
    label: 'Ahorro de espacio con Windows Slimmer',
    icon: <HardDrive className="w-4 h-4" />,
    items: [
      { k: 'Objetivo', v: 'Liberar GB en SSD de 120–256 GB' },
      { k: 'Limpieza', v: 'Restos de Windows Update antiguos' },
      { k: 'Bloatware', v: 'Quitar apps preinstaladas sin uso' },
      { k: 'Cuidado', v: 'Revisar lista antes de confirmar' },
    ],
  },
  '8.4': {
    label: 'Glary Utilities y Wise Disk Cleaner',
    icon: <Activity className="w-4 h-4" />,
    items: [
      { k: 'Wise Disk Cleaner', v: 'Temporales seguros marcados en verde' },
      { k: 'Glary Utilities', v: 'Mantenimiento en 1 clic y analizador' },
      { k: 'Regla', v: 'Evitar dejar varios residentes activos' },
      { k: 'Post-servicio', v: 'Dejar sistema ligero y limpio' },
    ],
  },
  '8.5': {
    label: 'Advanced SystemCare y Wise Memory Optimizer',
    icon: <Gauge className="w-4 h-4" />,
    items: [
      { k: 'Monitoreo RAM', v: 'Útil en PCs con 4 GB de memoria' },
      { k: 'Instalación', v: 'Rechazar barras o extras opcionales' },
      { k: 'Uso ideal', v: 'Preferir versión portátil en taller' },
      { k: 'Límite físico', v: 'No sustituye ampliar RAM o SSD' },
    ],
  },
  '8.6': {
    label: 'HDD (Desfragmentar) vs SSD / NVMe (TRIM)',
    icon: <HardDrive className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: 'Disco duro HDD', v: 'SÍ desfragmentar desde dfrgui' },
      { k: 'Unidad SSD/NVMe', v: 'NO desfragmentar · Usar TRIM' },
      { k: 'Registro Windows', v: 'Respaldar antes de compactar' },
      { k: 'Beneficio', v: 'Lectura ágil sin desgastar celdas' },
    ],
  },
  '9.1': {
    label: 'Tipos de malware y principales vías de contagio',
    icon: <ShieldCheck className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: 'Troyano / Gusano', v: 'Puerta trasera o propagación en red' },
      { k: 'Adware / PUP', v: 'Ventanas y cambios de navegador' },
      { k: 'Ransomware', v: 'Secuestra archivos pidiendo rescate' },
      { k: 'Vía común', v: 'Cracks, USB infectadas y phishing' },
    ],
  },
  '9.2': {
    label: 'Criterios para instalar antivirus oficiales',
    icon: <ShieldCheck className="w-4 h-4" />,
    items: [
      { k: 'Regla de oro', v: 'Solo 1 antivirus activo a la vez' },
      { k: 'Gratuitos', v: 'Windows Defender · Bitdefender Free' },
      { k: 'De pago', v: 'ESET · Kaspersky · Bitdefender Total' },
      { k: 'Post-instalar', v: 'Actualizar firmas y escaneo rápido' },
    ],
  },
  '9.3': {
    label: 'Seguridad de Windows (Windows Defender)',
    icon: <Lock className="w-4 h-4" />,
    items: [
      { k: 'Tiempo real', v: 'Protección activa ligera integrada' },
      { k: 'Pausa temporal', v: 'Solo al instalar utilería legítima' },
      { k: 'Exclusiones', v: 'Carpetas verificadas de diagnóstico' },
      { k: 'Offline Scan', v: 'Elimina amenazas persistentes al reiniciar' },
    ],
  },
  '9.4': {
    label: 'Limpieza bajo demanda con Malwarebytes Free',
    icon: <Activity className="w-4 h-4" />,
    items: [
      { k: '1. Actualizar', v: 'Descargar definiciones más recientes' },
      { k: '2. Análisis', v: 'Escaneo completo de amenazas/PUP' },
      { k: '3. Cuarentena', v: 'Aislar antes de borrar definitivo' },
      { k: '4. Navegador', v: 'Quitar extensiones desconocidas' },
    ],
  },
  '9.5': {
    label: 'Desinstalación limpia de programas y antivirus',
    icon: <Trash2 className="w-4 h-4" />,
    items: [
      { k: '1. Panel control', v: 'Desinstalar desde appwiz.cpl' },
      { k: '2. Tool oficial', v: 'Usar limpiador de la marca antivirus' },
      { k: '3. Reiniciar', v: 'Libera servicios y drivers residentes' },
      { k: '4. Verificar', v: 'Confirmar Defender activo al volver' },
    ],
  },
  '10.1': {
    label: 'Árbol rápido de solución de fallas comunes',
    icon: <Activity className="w-4 h-4" />,
    accent: 'amber',
    items: [
      { k: 'No enciende', v: 'Cable AC → Fuente ATX → F_PANEL' },
      { k: 'Sin video', v: 'Monitor → Limpiar RAM → GPU → BIOS' },
      { k: 'LEDs EZ Debug', v: 'CPU · DRAM · VGA · BOOT' },
      { k: 'Error Windows', v: 'sfc /scannow · DISM · Restauración' },
    ],
  },
  '10.2': {
    label: 'Cambio completo de gabinete (case)',
    icon: <Wrench className="w-4 h-4" />,
    items: [
      { k: 'Separadores', v: 'Solo en los orificios exactos ATX/mATX' },
      { k: 'I/O Shield', v: 'Colocar antes de fijar placa madre' },
      { k: 'Flujo de aire', v: 'Entrada frontal → Salida trasera' },
      { k: 'Prueba final', v: 'USB frontales, audio y temperaturas' },
    ],
  },
  '11.1': {
    label: 'Regla 3-2-1 para respaldo antes de formatear',
    icon: <Database className="w-4 h-4" />,
    items: [
      { k: '3 copias', v: 'Original + 2 copias de seguridad' },
      { k: '2 medios', v: 'Disco interno + SSD/USB externa' },
      { k: '1 externa', v: 'Fuera del equipo o en la nube' },
      { k: 'Verificar', v: 'Comparar GB y abrir archivos clave' },
    ],
  },
  '11.2': {
    label: 'Puntos de restauración y recuperación en Windows',
    icon: <MonitorCheck className="w-4 h-4" />,
    items: [
      { k: 'Activar en C:', v: 'Configuración → Protección del sistema' },
      { k: 'Punto manual', v: 'Antes de drivers o cambios fuertes' },
      { k: 'Alcance', v: 'Revierte sistema (no archivos borrados)' },
      { k: 'Uso', v: 'Recuperación rápida en minutos' },
    ],
  },
  '11.3': {
    label: 'EaseUS Todo Backup Free · Tipos de respaldo',
    icon: <Database className="w-4 h-4" />,
    items: [
      { k: 'Completo', v: 'Copia total de carpetas seleccionadas' },
      { k: 'Incremental', v: 'Solo cambios desde el último backup' },
      { k: 'Imagen sistema', v: 'Clona Windows listo para restaurar' },
      { k: 'Prueba real', v: 'Restaurar 1 archivo y confirmar' },
    ],
  },
  '11.4': {
    label: 'Kit esencial de programas post-formateo (Ninite)',
    icon: <DownloadCloud className="w-4 h-4" />,
    items: [
      { k: 'Navegación', v: 'Chrome / Firefox actualizados' },
      { k: 'Documentos', v: 'Lector PDF + Office / LibreOffice' },
      { k: 'Utilidades', v: '7-Zip / WinRAR + reproductor VLC' },
      { k: 'Soporte', v: 'AnyDesk (solo con permiso cliente)' },
    ],
  },
  '12.1': {
    label: 'Base para abrir tu propio taller o servicio técnico',
    icon: <Store className="w-4 h-4" />,
    items: [
      { k: 'Modalidad', v: 'Domicilio, casa o local comercial' },
      { k: 'Kit inicial', v: 'Herramientas, Ventoy, SSD backup' },
      { k: 'Recepción', v: 'Checklist físico y orden firmada' },
      { k: 'Transparencia', v: 'Fotos antes/después del servicio' },
    ],
  },
  '12.2': {
    label: 'Plan de negocio, catálogo y tarifas rentables',
    icon: <Store className="w-4 h-4" />,
    items: [
      { k: 'Preventivo', v: 'Limpieza + pasta + diagnóstico' },
      { k: 'Upgrade SSD', v: 'Cambio + migración de datos' },
      { k: 'Formateo', v: 'Respaldo + SO + drivers + básicos' },
      { k: 'Garantía', v: '30 días escrita en mano de obra' },
    ],
  },
  '12.3': {
    label: 'Marketing local para conseguir clientes constantes',
    icon: <Activity className="w-4 h-4" />,
    items: [
      { k: 'Google Maps', v: 'Perfil verificado con reseñas reales' },
      { k: 'WhatsApp Biz', v: 'Catálogo de servicios y respuestas' },
      { k: 'Redes locales', v: 'Videos/fotos de antes y después' },
      { k: 'Referidos', v: 'Descuento por recomendar amigos' },
    ],
  },
  '12.4': {
    label: 'Checklist de Proyecto Integrador y Clausura (15 jul)',
    icon: <MonitorCheck className="w-4 h-4" />,
    accent: 'teal',
    items: [
      { k: '1. Recepción', v: 'Orden de servicio y dictamen ESD' },
      { k: '2. Hardware', v: 'Limpieza, fuente ATX y almacenamiento' },
      { k: '3. Software', v: 'SO, drivers, backup y esenciales' },
      { k: '4. Entrega', v: 'Reporte técnico y firma final' },
    ],
  },
};

export const ReparacionPcTopicVisual: React.FC<Props> = ({ subtopicCode, title }) => {
  const spec = TOPIC_SPECS[subtopicCode];
  if (!spec) return null;

  const isAmber = spec.accent === 'amber';
  return (
    <figure
      className={`rounded-xl border overflow-hidden ${
        isAmber ? 'border-[#EED297] bg-[#FFFBF2]' : 'border-[#D4DCDE] bg-[#F6F9F8]'
      }`}
      aria-label={`Lámina ilustrativa ${subtopicCode}: ${title}`}
    >
      <div
        className={`px-3.5 py-2 border-b flex items-center gap-2 ${
          isAmber ? 'border-[#F0DCAA] bg-[#FEF4DC] text-[#92400E]' : 'border-[#DFE6E7] bg-[#EBF2F1] text-[#0F766E]'
        }`}
      >
        {spec.icon}
        <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">
          Lámina {subtopicCode} · {spec.label}
        </span>
      </div>
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {spec.items.map((it) => (
          <div
            key={it.k}
            className="rounded-lg bg-white border border-[#E2E8E9] px-3 py-2.5"
          >
            <p
              className={`font-mono text-[10px] uppercase tracking-wider font-bold ${
                isAmber ? 'text-[#B45309]' : 'text-[#0F766E]'
              }`}
            >
              {it.k}
            </p>
            <p className="text-xs text-[#14232E] mt-1 font-medium leading-snug">{it.v}</p>
          </div>
        ))}
      </div>
    </figure>
  );
};
