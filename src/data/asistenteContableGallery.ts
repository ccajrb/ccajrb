import mod1Img from '../assets/images/contable_mod1_fundamentos_1797819287288.jpg';
import mod2Img from '../assets/images/contable_mod2_partida_doble_1797819288775.jpg';
import mod3Img from '../assets/images/contable_mod3_fiscal_sat_1797819288280.jpg';
import mod4Img from '../assets/images/contable_mod4_excel_erp_1797819289300.jpg';
import mod5Img from '../assets/images/contable_mod5_nomina_estados_1797819288922.jpg';
import mod6Img from '../assets/images/contable_mod6_auditoria_emprende_1797819289810.jpg';

import t11Img from '../assets/images/contable_t1_1_rol_nube_1797821565271.jpg';
import t12Img from '../assets/images/contable_t1_2_ciclo_xml_1797821566274.jpg';
import t21Img from '../assets/images/contable_t2_1_software_sat_1797821565503.jpg';
import t22Img from '../assets/images/contable_t2_2_cartera_buzon_1797821566262.jpg';
import t31Img from '../assets/images/contable_t3_1_activos_costos_1797821566450.jpg';
import t32Img from '../assets/images/contable_t3_2_pasivos_nomina_1797821567031.jpg';
import t41Img from '../assets/images/contable_t4_1_excel_kpis_1797821581950.jpg';
import t42Img from '../assets/images/contable_t4_2_fiscal_auditoria_1797821586587.jpg';
import t51Img from '../assets/images/contable_t5_1_flujo_efectivo_1797821584279.jpg';
import t52Img from '../assets/images/contable_t5_2_presentacion_asesoria_1797821583411.jpg';
import t61Img from '../assets/images/contable_t6_1_proyecto_casos_1797821584161.jpg';
import t62Img from '../assets/images/contable_t6_2_ia_blockchain_lider_1797821584442.jpg';

export interface ThemeVisualAsset {
  src: string;
  caption: string;
  label: string;
}

export const CONTABLE_THEME_IMAGES: Record<string, ThemeVisualAsset> = {
  '1.1': {
    src: t11Img,
    label: 'Tema 1.1',
    caption: 'Consultoría digital, almacenamiento en la nube y seguridad de datos fiscales.',
  },
  '1.2': {
    src: t12Img,
    label: 'Tema 1.2',
    caption: 'Ciclo contable automatizado: XML/CFDI, partida doble y conciliación bancaria.',
  },
  '2.1': {
    src: t21Img,
    label: 'Tema 2.1',
    caption: 'Operación en software contable: pólizas automáticas y Contabilidad Electrónica.',
  },
  '2.2': {
    src: t22Img,
    label: 'Tema 2.2',
    caption: 'Antigüedad de saldos, calendario fiscal y seguimiento en Buzón Tributario.',
  },
  '3.1': {
    src: t31Img,
    label: 'Tema 3.1',
    caption: 'Gestión de inventarios (PEPS/Promedio), activos fijos y centros de costo.',
  },
  '3.2': {
    src: t32Img,
    label: 'Tema 3.2',
    caption: 'Cuentas por pagar, nómina digital IMSS/INFONAVIT y obligaciones laborales.',
  },
  '4.1': {
    src: t41Img,
    label: 'Tema 4.1',
    caption: 'Excel avanzado, tablas dinámicas, KPIs ejecutivos y razones financieras.',
  },
  '4.2': {
    src: t42Img,
    label: 'Tema 4.2',
    caption: 'Estrategia fiscal ISR/IVA, auditoría interna y control preventivo.',
  },
  '5.1': {
    src: t51Img,
    label: 'Tema 5.1',
    caption: 'Diagnóstico de liquidez mediante cascada de Flujos de Efectivo (NIF B-2).',
  },
  '5.2': {
    src: t52Img,
    label: 'Tema 5.2',
    caption: 'Presentación visual de resultados y junta consultiva con clientes.',
  },
  '6.1': {
    src: t61Img,
    label: 'Tema 6.1',
    caption: 'Proyecto final integrador en equipo y casos reales de despachos modernos.',
  },
  '6.2': {
    src: t62Img,
    label: 'Tema 6.2',
    caption: 'Inteligencia Artificial, contabilidad forense, blockchain y liderazgo.',
  },
};

export const CONTABLE_ALL_GALLERY: {
  id: string;
  src: string;
  moduleNumber: number;
  title: string;
  caption: string;
  kind: 'Módulo' | 'Tema';
}[] = [
  { id: 'M1', src: mod1Img, moduleNumber: 1, title: 'Módulo 1: Fundamentos Digitales', caption: 'Ecosistema digital, NIF y nube segura.', kind: 'Módulo' },
  { id: 'T1.1', src: t11Img, moduleNumber: 1, title: 'Tema 1.1: Nuevo Rol del Contador', caption: 'De registrador a asesor estratégico en la nube.', kind: 'Tema' },
  { id: 'T1.2', src: t12Img, moduleNumber: 1, title: 'Tema 1.2: Ciclo Automatizado', caption: 'Ecuación contable, XML/CFDI y conciliación.', kind: 'Tema' },
  { id: 'M2', src: mod2Img, moduleNumber: 2, title: 'Módulo 2: Software e Inteligencia', caption: 'Flujo contable digital y cumplimiento SAT.', kind: 'Módulo' },
  { id: 'T2.1', src: t21Img, moduleNumber: 2, title: 'Tema 2.1: Práctica en Software', caption: 'Configuración, pólizas masivas y Anexo 24.', kind: 'Tema' },
  { id: 'T2.2', src: t22Img, moduleNumber: 2, title: 'Tema 2.2: Gestión de Información', caption: 'Carteras, declaraciones y Buzón Tributario.', kind: 'Tema' },
  { id: 'M3', src: mod3Img, moduleNumber: 3, title: 'Módulo 3: Activos y Valuación', caption: 'Control integral de activos, costos y pasivos.', kind: 'Módulo' },
  { id: 'T3.1', src: t31Img, moduleNumber: 3, title: 'Tema 3.1: Activos y Costos', caption: 'Cobranza, inventarios, depreciaciones y áreas.', kind: 'Tema' },
  { id: 'T3.2', src: t32Img, moduleNumber: 3, title: 'Tema 3.2: Pasivos y Nómina', caption: 'Tesorería, IMSS, INFONAVIT y PTU.', kind: 'Tema' },
  { id: 'M4', src: mod4Img, moduleNumber: 4, title: 'Módulo 4: Análisis y Fiscal', caption: 'Inteligencia financiera y estrategia fiscal.', kind: 'Módulo' },
  { id: 'T4.1', src: t41Img, moduleNumber: 4, title: 'Tema 4.1: Análisis de Datos', caption: 'Excel avanzado, KPIs y razones financieras.', kind: 'Tema' },
  { id: 'T4.2', src: t42Img, moduleNumber: 4, title: 'Tema 4.2: Planeación Fiscal', caption: 'ISR, IVA, asesoría y control interno.', kind: 'Tema' },
  { id: 'M5', src: mod5Img, moduleNumber: 5, title: 'Módulo 5: Consultoría y Flujos', caption: 'Rol consultivo y diagnóstico de efectivo.', kind: 'Módulo' },
  { id: 'T5.1', src: t51Img, moduleNumber: 5, title: 'Tema 5.1: Flujos de Efectivo', caption: 'Estado NIF B-2: operación, inversión y financ.', kind: 'Tema' },
  { id: 'T5.2', src: t52Img, moduleNumber: 5, title: 'Tema 5.2: Asesoría al Cliente', caption: 'Informes ejecutivos y gráficos de alto impacto.', kind: 'Tema' },
  { id: 'M6', src: mod6Img, moduleNumber: 6, title: 'Módulo 6: Integración y Futuro', caption: 'Cierre práctico y tecnologías emergentes.', kind: 'Módulo' },
  { id: 'T6.1', src: t61Img, moduleNumber: 6, title: 'Tema 6.1: Proyecto Integrador', caption: 'Contabilidad completa y casos reales.', kind: 'Tema' },
  { id: 'T6.2', src: t62Img, moduleNumber: 6, title: 'Tema 6.2: Tendencias Futuras', caption: 'IA, contabilidad forense, blockchain y liderazgo.', kind: 'Tema' },
];

export function getSubtopicPhoto(subtopicCode: string): { src: string; caption: string; focus: string } {
  const parts = subtopicCode.split('.');
  const themeKey = `${parts[0]}.${parts[1]}`;
  const subIdx = Number(parts[2] ?? 1);
  const modNum = Number(parts[0] ?? 1);
  const modFallback = [mod1Img, mod2Img, mod3Img, mod4Img, mod5Img, mod6Img][modNum - 1] ?? mod1Img;
  const themeAsset = CONTABLE_THEME_IMAGES[themeKey];
  const src = subIdx % 2 === 1 ? (themeAsset?.src ?? modFallback) : modFallback;
  const caption = themeAsset?.caption ?? 'Referencia visual del curso.';
  // Vary focal crop slightly per subtopic so neighboring cards look visually distinct in the grid
  const positions = ['object-center', 'object-left', 'object-right', 'object-top'];
  const focus = positions[(subIdx - 1) % positions.length];
  return { src, caption, focus };
}
