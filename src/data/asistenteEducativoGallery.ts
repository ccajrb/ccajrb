import m1 from '../assets/images/edu_mod1_estimulacion_1797824378504.jpg';
import m2 from '../assets/images/edu_mod2_nee_inclusion_1797824378518.jpg';
import m3 from '../assets/images/edu_mod3_ludologia_1797824378727.jpg';
import m4 from '../assets/images/edu_mod4_nutricion_1797824379546.jpg';
import m5 from '../assets/images/edu_mod5_puericultura_1797824379652.jpg';
import m6 from '../assets/images/edu_mod6_psicologia_1797824379657.jpg';
import m7 from '../assets/images/edu_mod7_lab_alimentos_1797824393205.jpg';
import m8 from '../assets/images/edu_mod8_motriz_1797824393139.jpg';
import m9 from '../assets/images/edu_mod9_cendi_1797824393925.jpg';

import t1 from '../assets/images/edu_t1_sensorial_1797824394384.jpg';
import t2 from '../assets/images/edu_t2_adaptaciones_1797824395438.jpg';
import t3 from '../assets/images/edu_t3_dramatizacion_1797824394645.jpg';
import t4 from '../assets/images/edu_t4_ablactacion_1797824408402.jpg';
import t5 from '../assets/images/edu_t5_crecimiento_1797824409407.jpg';
import t6 from '../assets/images/edu_t6_apego_1797824408572.jpg';
import t7 from '../assets/images/edu_t7_papillas_1797824409402.jpg';
import t8 from '../assets/images/edu_t8_motriz_fina_1797824409124.jpg';
import t9 from '../assets/images/edu_t9_rincones_1797824410103.jpg';

export const EDU_MODULE_IMAGES: Record<number, { src: string; caption: string }> = {
  1: { src: m1, caption: 'Estimulación temprana en sala luminosa: vínculo, juego y exploración segura.' },
  2: { src: m2, caption: 'Rincón inclusivo NEE con tableros sensoriales, emociones y espacio de calma.' },
  3: { src: m3, caption: 'Ludoteca Montessori: bloques naturales, títeres, pañuelos y juego libre.' },
  4: { src: m4, caption: 'Nutrición infantil equilibrada: grupos de alimentos, porciones y presentación atractiva.' },
  5: { src: m5, caption: 'Estación de puericultura: higiene, baño seguro y cambio de pañal del lactante.' },
  6: { src: m6, caption: 'Rincón afectivo y emocional: muñecos, historias y educación socioemocional.' },
  7: { src: m7, caption: 'Laboratorio higiénico de alimentos: papillas naturales y control de inocuidad.' },
  8: { src: m8, caption: 'Circuito de motricidad gruesa: arco de madera, equilibrio, gateo y túnel.' },
  9: { src: m9, caption: 'Aula modelo CENDI: rincones organizados, mobiliario seguro y luz natural.' },
};

export const EDU_THEME_IMAGES: Record<string, { src: string; caption: string; label: string }> = {
  '1.1': { src: m1, label: 'Tema 1.1', caption: 'Fundamentos, historia y beneficios de la estimulación temprana.' },
  '1.2': { src: t1, label: 'Tema 1.2', caption: 'Estimulación cognitiva, sensorial, lenguaje y desarrollo motor.' },
  '2.1': { src: m2, label: 'Tema 2.1', caption: 'Comprensión de NEE, TEA, discapacidades y trastornos del aprendizaje.' },
  '2.2': { src: t2, label: 'Tema 2.2', caption: 'Adaptaciones metodológicas, apoyos sensoriales y colaboración familiar.' },
  '3.1': { src: m3, label: 'Tema 3.1', caption: 'Teorías y etapas del juego (Piaget, Vygotsky) como motor de aprendizaje.' },
  '3.2': { src: t3, label: 'Tema 3.2', caption: 'Juego de rol, dramatización, actividades sensoriales y materiales didácticos.' },
  '4.1': { src: m4, label: 'Tema 4.1', caption: 'Requerimientos nutricionales por etapa e importancia de la leche materna.' },
  '4.2': { src: t4, label: 'Tema 4.2', caption: 'Ablactación segura, menús balanceados y hábitos saludables.' },
  '5.1': { src: m5, label: 'Tema 5.1', caption: 'Cuidados diarios del recién nacido: higiene, baño y prevención.' },
  '5.2': { src: t5, label: 'Tema 5.2', caption: 'Control de peso, talla, perímetro cefálico y signos de alerta.' },
  '6.1': { src: m6, label: 'Tema 6.1', caption: 'Etapas del desarrollo psicosocial y cognitivo (Freud, Erikson).' },
  '6.2': { src: t6, label: 'Tema 6.2', caption: 'Vínculo afectivo, tipos de apego y seguridad emocional en la infancia.' },
  '7.1': { src: m7, label: 'Tema 7.1', caption: 'Inocuidad, normas de manipulación, cocción y conservación de alimentos.' },
  '7.2': { src: t7, label: 'Tema 7.2', caption: 'Progresión real de texturas: puré liso, triturado, picado y trozos blandos.' },
  '8.1': { src: m8, label: 'Tema 8.1', caption: 'Motricidad gruesa: control corporal, gateo, equilibrio y coordinación.' },
  '8.2': { src: t8, label: 'Tema 8.2', caption: 'Motricidad fina: pinza, coordinación ojo-mano y garabateo creativo.' },
  '9.1': { src: m9, label: 'Tema 9.1', caption: 'Marco legal, normatividad y estructura organizacional de un CENDI.' },
  '9.2': { src: t9, label: 'Tema 9.2', caption: 'Diseño seguro de espacios, accesos, rincones y planeación anual/diaria.' },
};

export const EDU_ALL_GALLERY: {
  id: string;
  src: string;
  moduleNumber: number;
  title: string;
  caption: string;
  kind: 'Materia' | 'Tema';
}[] = [
  { id: 'M1', src: m1, moduleNumber: 1, title: 'Estimulación Temprana I', caption: 'Sala de estimulación y desarrollo integral.', kind: 'Materia' },
  { id: 'T1.2', src: t1, moduleNumber: 1, title: 'Áreas Sensoriales y Motoras', caption: 'Exploración táctil, cognitiva y de lenguaje.', kind: 'Tema' },
  { id: 'M2', src: m2, moduleNumber: 2, title: 'Necesidades Educativas Especiales', caption: 'Espacio inclusivo con apoyos visuales.', kind: 'Materia' },
  { id: 'T2.2', src: t2, moduleNumber: 2, title: 'Estrategias de Inclusión', caption: 'Acompañamiento respetuoso y regulación sensorial.', kind: 'Tema' },
  { id: 'M3', src: m3, moduleNumber: 3, title: 'Ludología', caption: 'Ludoteca Montessori y juego estructurado.', kind: 'Materia' },
  { id: 'T3.2', src: t3, moduleNumber: 3, title: 'Juego de Rol y Dramatización', caption: 'Expresión simbólica y habilidades sociales.', kind: 'Tema' },
  { id: 'M4', src: m4, moduleNumber: 4, title: 'Nutrición Infantil', caption: 'Platos equilibrados y colores naturales.', kind: 'Materia' },
  { id: 'T4.2', src: t4, moduleNumber: 4, title: 'Ablactación y Menús', caption: 'Inicio seguro de alimentación complementaria.', kind: 'Tema' },
  { id: 'M5', src: m5, moduleNumber: 5, title: 'Puericultura I', caption: 'Higiene, baño y cambio de pañal seguro.', kind: 'Materia' },
  { id: 'T5.2', src: t5, moduleNumber: 5, title: 'Control de Crecimiento', caption: 'Báscula, perímetro cefálico y percentiles.', kind: 'Tema' },
  { id: 'M6', src: m6, moduleNumber: 6, title: 'Psicología del Desarrollo', caption: 'Emociones, juego afectivo y lectura.', kind: 'Materia' },
  { id: 'T6.2', src: t6, moduleNumber: 6, title: 'Vínculo Afectivo y Apego', caption: 'Contención emocional y apego seguro.', kind: 'Tema' },
  { id: 'M7', src: m7, moduleNumber: 7, title: 'Laboratorio de Alimentos', caption: 'Preparación higiénica de papillas.', kind: 'Materia' },
  { id: 'T7.2', src: t7, moduleNumber: 7, title: 'Texturas por Edad', caption: 'Evolución de puré suave a trozos blandos.', kind: 'Tema' },
  { id: 'M8', src: m8, moduleNumber: 8, title: 'Desarrollo Motriz', caption: 'Circuito de equilibrio, arco y gateo.', kind: 'Materia' },
  { id: 'T8.2', src: t8, moduleNumber: 8, title: 'Motricidad Fina', caption: 'Pinza, pinzas de madera y garabateo.', kind: 'Tema' },
  { id: 'M9', src: m9, moduleNumber: 9, title: 'Organización de un CENDI', caption: 'Aula integral con rincones seguros.', kind: 'Materia' },
  { id: 'T9.2', src: t9, moduleNumber: 9, title: 'Espacios y Seguridad', caption: 'Rutas despejadas y mobiliario redondeado.', kind: 'Tema' },
];

export function getEduSubtopicPhoto(subtopicCode: string): { src: string; caption: string; focus: string } {
  const parts = subtopicCode.split('.');
  const modNum = Number(parts[0] ?? 1);
  const themeKey = `${parts[0]}.${parts[1]}`;
  const subIdx = Number(parts[2] ?? 1);
  const themeAsset = EDU_THEME_IMAGES[themeKey];
  const modAsset = EDU_MODULE_IMAGES[modNum];
  const altKey = parts[1] === '1' ? `${parts[0]}.2` : `${parts[0]}.1`;
  const altAsset = EDU_THEME_IMAGES[altKey];
  const chosen = subIdx % 2 === 1 ? (themeAsset ?? modAsset) : (altAsset ?? modAsset);
  const positions = ['object-center', 'object-left', 'object-right', 'object-top'];
  return {
    src: chosen.src,
    caption: chosen.caption,
    focus: positions[(subIdx - 1) % positions.length],
  };
}
