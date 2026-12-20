export interface PcVideoRef {
  id: string;
  code: string;
  moduleNumber: number;
  subtopicCodes: string[];
  title: string;
  durationHint: string;
  whenToWatch: string;
  purpose: string;
  url: string;
}

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const PC_VIDEOS: PcVideoRef[] = [
  // Módulo 1
  { id: 'vp-1-1', code: 'VP1.1', moduleNumber: 1, subtopicCodes: ['1.1'], title: 'Cómo funciona una computadora y sus partes internas', durationHint: '10 – 14 min', whenToWatch: 'Sesión 1.1', purpose: 'Identificar placa madre, CPU, RAM, almacenamiento, GPU y fuente de poder.', url: yt('partes internas de una computadora y como funcionan explicado facil') },
  { id: 'vp-1-2', code: 'VP1.2', moduleNumber: 1, subtopicCodes: ['1.2'], title: 'Kit básico de herramientas para técnico en reparación de PC', durationHint: '8 – 12 min', whenToWatch: 'Sesión 1.2', purpose: 'Uso correcto de destornilladores, pinzas, alcohol isopropílico y multímetro.', url: yt('herramientas basicas para reparar computadoras tecnico pc') },
  { id: 'vp-1-3', code: 'VP1.3', moduleNumber: 1, subtopicCodes: ['1.3'], title: 'Seguridad eléctrica y descarga electrostática (ESD) en PC', durationHint: '6 – 10 min', whenToWatch: 'Sesión 1.3', purpose: 'Cómo descargar energía residual y usar la pulsera antiestática.', url: yt('pulsera antiestatica y seguridad antes de abrir una pc esd') },

  // Módulo 2
  { id: 'vp-2-1', code: 'VP2.1', moduleNumber: 2, subtopicCodes: ['2.1'], title: 'Cómo desarmar una PC de escritorio paso a paso sin dañar piezas', durationHint: '12 – 18 min', whenToWatch: 'Sesión 2.1', purpose: 'Orden seguro de desmontaje y clasificación de tornillería.', url: yt('como desarmar una pc de escritorio paso a paso desde cero') },
  { id: 'vp-2-2', code: 'VP2.2', moduleNumber: 2, subtopicCodes: ['2.2'], title: 'Instalar procesador Intel (LGA), pasta térmica y disipador', durationHint: '10 – 15 min', whenToWatch: 'Sesión 2.2', purpose: 'Orientación correcta del triángulo guía y apriete en cruz.', url: yt('como instalar procesador intel lga y pasta termica paso a paso') },
  { id: 'vp-2-3', code: 'VP2.3', moduleNumber: 2, subtopicCodes: ['2.3'], title: 'Armar una computadora con procesador AMD (AM4 / AM5)', durationHint: '12 – 20 min', whenToWatch: 'Sesión 2.3', purpose: 'Cuidados con pines AMD, cooler y verificación de arranque.', url: yt('como instalar procesador amd ryzen am4 am5 paso a paso') },
  { id: 'vp-2-4', code: 'VP2.4', moduleNumber: 2, subtopicCodes: ['2.4'], title: 'Cómo conectar el Panel Frontal (POWER SW, RESET, LEDs)', durationHint: '6 – 10 min', whenToWatch: 'Sesión 2.4', purpose: 'Identificar polaridades en el bloque F_PANEL / JFP1.', url: yt('como conectar panel frontal de la pc power sw reset led') },

  // Módulo 3
  { id: 'vp-3-1', code: 'VP3.1', moduleNumber: 3, subtopicCodes: ['3.1'], title: 'Partes y conectores de una tarjeta madre (motherboard)', durationHint: '10 – 16 min', whenToWatch: 'Sesión 3.1', purpose: 'Ubicar VRM, socket, PCIe, M.2, SATA y pila CR2032.', url: yt('partes de una tarjeta madre motherboard explicado español') },
  { id: 'vp-3-2', code: 'VP3.2', moduleNumber: 3, subtopicCodes: ['3.2'], title: 'Cómo entrar al BIOS/UEFI y cambiar el orden de arranque', durationHint: '8 – 14 min', whenToWatch: 'Sesión 3.2', purpose: 'Configurar prioridad USB, fecha/hora y virtualización.', url: yt('como entrar al bios uefi y configurar arranque usb boot') },
  { id: 'vp-3-2b', code: 'VP3.2B', moduleNumber: 3, subtopicCodes: ['3.2'], title: 'Qué es UEFI, Legacy, TPM 2.0, Secure Boot, XMP y Virtualización', durationHint: '10 – 15 min', whenToWatch: 'Sesión 3.2', purpose: 'Entender cada ajuste crítico del BIOS moderno sin dañar el equipo.', url: yt('que es uefi legacy tpm 2.0 secure boot xmp virtualizacion bios') },
  { id: 'vp-3-3', code: 'VP3.3', moduleNumber: 3, subtopicCodes: ['3.3'], title: 'Cómo quitar contraseña del BIOS (Clear CMOS / jumper)', durationHint: '6 – 12 min', whenToWatch: 'Sesión 3.3', purpose: 'Procedimiento seguro de reseteo por batería o jumper CLR_CMOS.', url: yt('como quitar contraseña del bios clear cmos bateria jumper') },
  { id: 'vp-3-3b', code: 'VP3.3B', moduleNumber: 3, subtopicCodes: ['3.1', '3.3'], title: 'Diagnóstico con LEDs EZ Debug (CPU, DRAM, VGA, BOOT) y pitidos POST', durationHint: '7 – 12 min', whenToWatch: 'Sesión 3.1 – 3.3', purpose: 'Identificar por qué una PC enciende pero no da video.', url: yt('diagnostico leds ez debug cpu dram vga boot tarjeta madre') },
  { id: 'vp-3-4', code: 'VP3.4', moduleNumber: 3, subtopicCodes: ['3.4'], title: 'Práctica de ensamble en PC Building Simulator 2 Demo', durationHint: '12 – 20 min', whenToWatch: 'Sesión 3.4', purpose: 'Ensamble virtual y diagnóstico de fallas guiado.', url: yt('pc building simulator 2 tutorial español armado de pc') },

  // Módulo 4
  { id: 'vp-4-1', code: 'VP4.1', moduleNumber: 4, subtopicCodes: ['4.1'], title: 'Diferencias entre HDD, SSD SATA y SSD M.2 NVMe', durationHint: '8 – 12 min', whenToWatch: 'Sesión 4.1', purpose: 'Identificar muescas, velocidades y recomendaciones de mejora.', url: yt('diferencia entre hdd ssd sata y m2 nvme explicado') },
  { id: 'vp-4-2', code: 'VP4.2', moduleNumber: 4, subtopicCodes: ['4.2'], title: 'Cómo instalar un SSD M.2 NVMe en la tarjeta madre', durationHint: '6 – 10 min', whenToWatch: 'Sesión 4.2', purpose: 'Colocación del separador, inserción a 25° y detección en BIOS.', url: yt('como instalar ssd m2 nvme paso a paso en pc') },
  { id: 'vp-4-3', code: 'VP4.3', moduleNumber: 4, subtopicCodes: ['4.3'], title: 'Instalar tarjeta adaptadora PCIe a M.2 NVMe', durationHint: '7 – 12 min', whenToWatch: 'Sesión 4.3', purpose: 'Modernizar placas madre sin ranura M.2 nativa.', url: yt('instalar placa adaptadora pcie a ssd nvme m2') },
  { id: 'vp-4-4', code: 'VP4.4', moduleNumber: 4, subtopicCodes: ['4.4'], title: 'Limpieza y mantenimiento preventivo de la tarjeta madre', durationHint: '10 – 16 min', whenToWatch: 'Sesión 4.4', purpose: 'Uso seguro de sopladora, brocha y alcohol isopropílico.', url: yt('como limpiar tarjeta madre mantenimiento preventivo pc') },
  { id: 'vp-4-5', code: 'VP4.5', moduleNumber: 4, subtopicCodes: ['4.5'], title: 'Mantenimiento seguro de una fuente de poder ATX', durationHint: '8 – 14 min', whenToWatch: 'Sesión 4.5', purpose: 'Limpieza por rejillas e inspección de cables sin abrir carcasa.', url: yt('mantenimiento y limpieza de fuente de poder pc atx') },
  { id: 'vp-4-6', code: 'VP4.6', moduleNumber: 4, subtopicCodes: ['4.6'], title: 'Cómo usar un tester digital ATX para fuentes de poder', durationHint: '7 – 12 min', whenToWatch: 'Sesión 4.6', purpose: 'Interpretar +12 V, +5 V, +3.3 V y Power Good (PG).', url: yt('como usar tester digital de fuente de poder atx') },

  // Módulo 5
  { id: 'vp-5-1', code: 'VP5.1', moduleNumber: 5, subtopicCodes: ['5.1'], title: 'Qué es un sistema operativo: 32 vs 64 bits, MBR vs GPT', durationHint: '8 – 12 min', whenToWatch: 'Sesión 5.1', purpose: 'Bases de Windows, Linux, licencias y esquemas de arranque.', url: yt('que es un sistema operativo diferencia 32 y 64 bits mbr gpt') },
  { id: 'vp-5-2', code: 'VP5.2', moduleNumber: 5, subtopicCodes: ['5.2'], title: 'Descargar ISO oficial de Windows 10/11 y Office desde Microsoft', durationHint: '6 – 10 min', whenToWatch: 'Sesión 5.2', purpose: 'Obtener instaladores limpios y seguros del portal oficial.', url: yt('descargar iso oficial windows 10 11 microsoft media creation tool') },
  { id: 'vp-5-3', code: 'VP5.3', moduleNumber: 5, subtopicCodes: ['5.3'], title: 'Crear USB booteable y multiboot con Ventoy paso a paso', durationHint: '8 – 14 min', whenToWatch: 'Sesión 5.3', purpose: 'Almacenar varias ISOs de sistemas operativos en una sola memoria.', url: yt('como crear usb multiboot con ventoy paso a paso') },
  { id: 'vp-5-3b', code: 'VP5.3B', moduleNumber: 5, subtopicCodes: ['5.3'], title: 'Rufus vs Ventoy: diferencias y cómo configurar GPT / UEFI', durationHint: '7 – 11 min', whenToWatch: 'Sesión 5.3', purpose: 'Saber elegir la herramienta adecuada según el equipo del cliente.', url: yt('rufus vs ventoy diferencias crear usb booteable gpt uefi') },

  // Módulo 6
  { id: 'vp-6-1', code: 'VP6.1', moduleNumber: 6, subtopicCodes: ['6.1'], title: 'Cómo instalar Windows 7, 8.1, 10 y 11 desde USB', durationHint: '14 – 22 min', whenToWatch: 'Sesión 6.1', purpose: 'Instalación limpia desde cero y configuración OOBE.', url: yt('como instalar windows 10 y 11 desde usb paso a paso') },
  { id: 'vp-6-1b', code: 'VP6.1B', moduleNumber: 6, subtopicCodes: ['6.1'], title: 'Instalar Windows 11 sin internet ni cuenta Microsoft (OOBE\\BYPASSNRO)', durationHint: '5 – 9 min', whenToWatch: 'Sesión 6.1', purpose: 'Crear cuenta local limpia desde Shift + F10 en la instalación.', url: yt('instalar windows 11 cuenta local sin internet oobe bypassnro') },
  { id: 'vp-6-1c', code: 'VP6.1C', moduleNumber: 6, subtopicCodes: ['6.1'], title: 'Solucionar “No se encontraron unidades” al instalar Windows (Intel VMD / IRST)', durationHint: '7 – 12 min', whenToWatch: 'Sesión 6.1', purpose: 'Cargar el driver de almacenamiento en laptops Intel 11va–14va gen.', url: yt('no se encontraron unidades al instalar windows 11 intel vmd irst') },
  { id: 'vp-6-2', code: 'VP6.2', moduleNumber: 6, subtopicCodes: ['6.2'], title: 'Instalar Windows 10 portátil en USB o SSD externo (Rufus)', durationHint: '8 – 14 min', whenToWatch: 'Sesión 6.2', purpose: 'Crear un Windows To Go para diagnóstico en taller.', url: yt('windows to go instalar windows 10 en usb externo rufus') },
  { id: 'vp-6-3', code: 'VP6.3', moduleNumber: 6, subtopicCodes: ['6.3'], title: 'Cómo particionar un disco duro en Windows (diskmgmt.msc)', durationHint: '7 – 12 min', whenToWatch: 'Sesión 6.3', purpose: 'Separar Sistema (C:) y Datos (D:) en NTFS.', url: yt('como particionar disco duro en windows 10 11 administrador de discos') },
  { id: 'vp-6-3b', code: 'VP6.3B', moduleNumber: 6, subtopicCodes: ['6.1', '6.3'], title: 'Error disco MBR vs GPT al instalar Windows: solución con diskpart', durationHint: '6 – 10 min', whenToWatch: 'Sesión 6.1 – 6.3', purpose: 'Convertir tabla de partición con Shift + F10 en discos vacíos.', url: yt('windows no se puede instalar en este disco gpt mbr diskpart solucion') },

  // Módulo 7
  { id: 'vp-7-1', code: 'VP7.1', moduleNumber: 7, subtopicCodes: ['7.1'], title: 'Qué es la virtualización y cómo configurar VirtualBox', durationHint: '10 – 15 min', whenToWatch: 'Sesión 7.1', purpose: 'Asignar RAM, núcleos, disco virtual y Snapshots.', url: yt('como usar virtualbox desde cero crear maquina virtual') },
  { id: 'vp-7-2', code: 'VP7.2', moduleNumber: 7, subtopicCodes: ['7.2'], title: 'Instalar Windows 10 actualizado en VirtualBox + Guest Additions', durationHint: '12 – 18 min', whenToWatch: 'Sesión 7.2', purpose: 'Crear entorno virtual de prácticas con pantalla completa.', url: yt('instalar windows 10 en virtualbox guest additions paso a paso') },
  { id: 'vp-7-3', code: 'VP7.3', moduleNumber: 7, subtopicCodes: ['7.3'], title: 'Cómo instalar y actualizar drivers oficiales correctamente', durationHint: '8 – 14 min', whenToWatch: 'Sesión 7.3', purpose: 'Resolver alertas en Administrador de dispositivos.', url: yt('como descargar e instalar drivers oficiales windows administrador de dispositivos') },

  // Módulo 8
  { id: 'vp-8-1', code: 'VP8.1', moduleNumber: 8, subtopicCodes: ['8.1'], title: 'Cómo diagnosticar lentitud antes de optimizar Windows', durationHint: '8 – 12 min', whenToWatch: 'Sesión 8.1', purpose: 'Medir RAM, CPU, disco y programas de inicio.', url: yt('como saber por que esta lenta mi pc administrador de tareas') },
  { id: 'vp-8-2', code: 'VP8.2', moduleNumber: 8, subtopicCodes: ['8.2'], title: 'Optimizar inicio con MSCONFIG y limpiar con CCleaner', durationHint: '8 – 14 min', whenToWatch: 'Sesión 8.2', purpose: 'Desactivar servicios innecesarios y borrar temporales.', url: yt('optimizar windows con msconfig y ccleaner paso a paso') },
  { id: 'vp-8-3', code: 'VP8.3', moduleNumber: 8, subtopicCodes: ['8.3'], title: 'Liberar espacio con Windows Slimmer y limpieza profunda', durationHint: '6 – 12 min', whenToWatch: 'Sesión 8.3', purpose: 'Eliminar residuos de actualizaciones en SSD pequeños.', url: yt('windows slimmer liberar espacio y acelerar windows') },
  { id: 'vp-8-4', code: 'VP8.4', moduleNumber: 8, subtopicCodes: ['8.4'], title: 'Limpieza con Glary Utilities y Wise Disk Cleaner', durationHint: '8 – 12 min', whenToWatch: 'Sesión 8.4', purpose: 'Mantenimiento rápido de temporales y duplicados.', url: yt('como usar glary utilities y wise disk cleaner optimizar pc') },
  { id: 'vp-8-5', code: 'VP8.5', moduleNumber: 8, subtopicCodes: ['8.5'], title: 'Uso controlado de Advanced SystemCare y Wise Memory Optimizer', durationHint: '8 – 12 min', whenToWatch: 'Sesión 8.5', purpose: 'Monitoreo de memoria RAM en equipos básicos.', url: yt('advanced systemcare y wise memory optimizer tutorial español') },
  { id: 'vp-8-6', code: 'VP8.6', moduleNumber: 8, subtopicCodes: ['8.6'], title: 'Desfragmentar HDD vs optimizar SSD (TRIM) en Windows', durationHint: '6 – 10 min', whenToWatch: 'Sesión 8.6', purpose: 'Cuidar la vida útil de los discos sólidos.', url: yt('desfragmentar disco duro hdd vs trim ssd windows') },

  // Módulo 9
  { id: 'vp-9-1', code: 'VP9.1', moduleNumber: 9, subtopicCodes: ['9.1'], title: 'Tipos de virus y malware (troyano, ransomware, phishing)', durationHint: '8 – 14 min', whenToWatch: 'Sesión 9.1', purpose: 'Comprender vectores de infección y prevención.', url: yt('tipos de virus y malware explicado facil seguridad informatica') },
  { id: 'vp-9-2', code: 'VP9.2', moduleNumber: 9, subtopicCodes: ['9.2'], title: 'Comparativa e instalación de antivirus gratuitos y de pago', durationHint: '8 – 12 min', whenToWatch: 'Sesión 9.2', purpose: 'Elegir e instalar protección oficial sin conflictos.', url: yt('mejores antivirus gratuitos y de pago para windows instalar') },
  { id: 'vp-9-3', code: 'VP9.3', moduleNumber: 9, subtopicCodes: ['9.3'], title: 'Activar, configurar y pausar Windows Defender correctamente', durationHint: '6 – 10 min', whenToWatch: 'Sesión 9.3', purpose: 'Administrar exclusiones y examen sin conexión.', url: yt('configurar activar desactivar windows defender windows 10 11') },
  { id: 'vp-9-4', code: 'VP9.4', moduleNumber: 9, subtopicCodes: ['9.4'], title: 'Eliminar virus y adware con Malwarebytes Free', durationHint: '7 – 12 min', whenToWatch: 'Sesión 9.4', purpose: 'Escaneo profundo, cuarentena y limpieza de navegadores.', url: yt('como usar malwarebytes free para eliminar virus paso a paso') },
  { id: 'vp-9-5', code: 'VP9.5', moduleNumber: 9, subtopicCodes: ['9.5'], title: 'Cómo desinstalar un antivirus o programa sin residuos', durationHint: '6 – 10 min', whenToWatch: 'Sesión 9.5', purpose: 'Uso de desinstaladores oficiales y verificación de Defender.', url: yt('como desinstalar un antivirus completamente sin residuos windows') },

  // Módulo 10
  { id: 'vp-10-1', code: 'VP10.1', moduleNumber: 10, subtopicCodes: ['10.1'], title: 'Diagnóstico de fallas comunes: no da video, BSOD y reinicios', durationHint: '14 – 22 min', whenToWatch: 'Sesión 10.1', purpose: 'Descarte ordenado por hardware y comandos sfc/DISM.', url: yt('pc enciende pero no da video solucion fallas comunes hardware') },
  { id: 'vp-10-2', code: 'VP10.2', moduleNumber: 10, subtopicCodes: ['10.2'], title: 'Cómo cambiar una PC a un gabinete (case) nuevo', durationHint: '14 – 20 min', whenToWatch: 'Sesión 10.2', purpose: 'Separadores, I/O shield, flujo de aire y gestión de cables.', url: yt('como cambiar componentes de pc a otro gabinete nuevo paso a paso') },
  { id: 'vp-10-3', code: 'VP10.3', moduleNumber: 10, subtopicCodes: ['10.3'], title: 'Mantenimiento y cambio de pasta térmica de tarjeta de video (GPU)', durationHint: '10 – 16 min', whenToWatch: 'Sesión 10.3', purpose: 'Limpieza segura de disipador, alcohol isopropílico y pasta.', url: yt('mantenimiento tarjeta de video gpu cambio de pasta termica') },

  // Módulo 11
  { id: 'vp-11-1', code: 'VP11.1', moduleNumber: 11, subtopicCodes: ['11.1'], title: 'Cómo hacer respaldo completo de archivos antes de formatear', durationHint: '7 – 12 min', whenToWatch: 'Sesión 11.1', purpose: 'Regla 3-2-1 y verificación de carpetas del cliente.', url: yt('como respaldar archivos antes de formatear windows') },
  { id: 'vp-11-2', code: 'VP11.2', moduleNumber: 11, subtopicCodes: ['11.2'], title: 'Crear punto de restauración y recuperar Windows', durationHint: '6 – 10 min', whenToWatch: 'Sesión 11.2', purpose: 'Revertir cambios o fallos de actualización.', url: yt('crear punto de restauracion y restaurar sistema windows 10 11') },
  { id: 'vp-11-3', code: 'VP11.3', moduleNumber: 11, subtopicCodes: ['11.3'], title: 'Respaldo y restauración con EaseUS Todo Backup Free', durationHint: '8 – 14 min', whenToWatch: 'Sesión 11.3', purpose: 'Copias comprimidas de archivos e imagen del sistema.', url: yt('tutorial easeus todo backup free respaldo y restauracion español') },
  { id: 'vp-11-4', code: 'VP11.4', moduleNumber: 11, subtopicCodes: ['11.4'], title: 'Instalar programas esenciales rápido y seguro con Ninite', durationHint: '6 – 10 min', whenToWatch: 'Sesión 11.4', purpose: 'Navegador, PDF, 7-Zip, VLC y ofimática sin bloatware.', url: yt('programas esenciales despues de formatear pc ninite tutorial') },

  // Módulo 12
  { id: 'vp-12-1', code: 'VP12.1', moduleNumber: 12, subtopicCodes: ['12.1'], title: 'Cómo iniciar tu propio taller de reparación de computadoras', durationHint: '10 – 16 min', whenToWatch: 'Sesión 12.1', purpose: 'Equipamiento inicial, recepción y orden de servicio.', url: yt('como iniciar un negocio de reparacion de computadoras desde cero') },
  { id: 'vp-12-2', code: 'VP12.2', moduleNumber: 12, subtopicCodes: ['12.2'], title: 'Cómo cobrar y crear un plan de servicios técnicos', durationHint: '8 – 14 min', whenToWatch: 'Sesión 12.2', purpose: 'Tarifario rentable, tiempos de entrega y garantías.', url: yt('cuanto cobrar por reparar computadoras lista de precios taller') },
  { id: 'vp-12-3', code: 'VP12.3', moduleNumber: 12, subtopicCodes: ['12.3'], title: 'Marketing local para técnicos: WhatsApp Business y Google Maps', durationHint: '8 – 14 min', whenToWatch: 'Sesión 12.3', purpose: 'Atraer clientes mostrando trabajos reales antes/después.', url: yt('marketing para negocio de reparacion de computadoras whatsapp google') },
  { id: 'vp-12-4', code: 'VP12.4', moduleNumber: 12, subtopicCodes: ['12.4'], title: 'Checklist profesional de entrega y cierre de servicio técnico', durationHint: '6 – 10 min', whenToWatch: 'Sesión 12.4', purpose: 'Revisión final de hardware, software y satisfacción del cliente.', url: yt('checklist entrega reparacion de computadoras soporte tecnico') },
];

export function getPcVideosForModule(moduleNumber: number): PcVideoRef[] {
  return PC_VIDEOS.filter((v) => v.moduleNumber === moduleNumber);
}

export function getPcVideosForSubtopic(code: string): PcVideoRef[] {
  return PC_VIDEOS.filter((v) => v.subtopicCodes.includes(code));
}
