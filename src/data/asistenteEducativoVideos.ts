export interface EduVideoRef {
  id: string;
  moduleNumber: number;
  subtopicCode: string;
  title: string;
  channelHint: string;
  durationHint: string;
  focus: string;
  url: string;
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const EDU_VIDEOS: EduVideoRef[] = [
  // Materia 1 (5)
  { id: 'VE1.1.1', moduleNumber: 1, subtopicCode: '1.1.1', title: 'Historia y fundamentos de la estimulación temprana', channelHint: 'Educación Inicial MX', durationHint: '10–15 min', focus: 'Neuroplasticidad cerebral y periodos sensibles en primera infancia.', url: yt('historia conceptos clave estimulacion temprana neuroplasticidad primera infancia') },
  { id: 'VE1.1.2', moduleNumber: 1, subtopicCode: '1.1.2', title: 'Beneficios reales de la estimulación temprana respetuosa', channelHint: 'Pediatría & Crianza', durationHint: '8–14 min', focus: 'Impacto en lenguaje, autonomía y prevención de sobreestimulación.', url: yt('beneficios estimulacion temprana desarrollo infantil respetuosa') },
  { id: 'VE1.2.1', moduleNumber: 1, subtopicCode: '1.2.1', title: 'Actividades para estimular desarrollo cognitivo y lenguaje', channelHint: 'Terapia de Lenguaje Infantil', durationHint: '12–16 min', focus: 'Tarjetas visuales, permanencia del objeto y canciones rítmicas.', url: yt('estimulacion temprana cognitiva y lenguaje 0 a 2 anos ejercicios') },
  { id: 'VE1.2.2', moduleNumber: 1, subtopicCode: '1.2.2', title: 'Estimulación socioemocional en lactantes y maternales', channelHint: 'Crianza Respetuosa', durationHint: '10–14 min', focus: 'Seguridad afectiva, juego frente al espejo y turnos sencillos.', url: yt('estimulacion desarrollo social y emocional bebes ninos preescolar') },
  { id: 'VE1.2.3', moduleNumber: 1, subtopicCode: '1.2.3', title: 'Tummy time y estimulación físico-motora segura (0–18 m)', channelHint: 'Fisioterapia Pediátrica', durationHint: '12–18 min', focus: 'Posturas naturales sin forzar sedestación ni usar andadera.', url: yt('estimulacion temprana desarrollo fisico motor tummy time bebes') },

  // Materia 2 (6)
  { id: 'VE2.1.1', moduleNumber: 2, subtopicCode: '2.1.1', title: 'Atención a discapacidades físicas, sensoriales y cognitivas', channelHint: 'Educación Inclusiva SEP', durationHint: '14–18 min', focus: 'Lenguaje respetuoso centrado en la persona y accesibilidad.', url: yt('educacion inclusiva discapacidad fisica sensorial cognitiva preescolar') },
  { id: 'VE2.1.2', moduleNumber: 2, subtopicCode: '2.1.2', title: 'Señales tempranas de TEA y apoyos visuales en aula', channelHint: 'Autismo en la Escuela', durationHint: '14–20 min', focus: 'Anticipación, agendas con pictogramas y regulación sensorial.', url: yt('trastorno espectro autista TEA senales tempranas pictogramas preescolar') },
  { id: 'VE2.1.3', moduleNumber: 2, subtopicCode: '2.1.3', title: 'Detección temprana de trastornos del aprendizaje', channelHint: 'Psicopedagogía Infantil', durationHint: '12–16 min', focus: 'Alertas en atención, memoria y secuencia en primera infancia.', url: yt('trastornos del aprendizaje en preescolar senales de alerta') },
  { id: 'VE2.2.1', moduleNumber: 2, subtopicCode: '2.2.1', title: 'Adaptaciones curriculares y Diseño Universal (DUA)', channelHint: 'Docentes Inclusivos', durationHint: '12–18 min', focus: 'Ajustar materiales y consignas manteniendo participación grupal.', url: yt('adaptaciones curriculares DUA educacion inicial preescolar ejemplos') },
  { id: 'VE2.2.2', moduleNumber: 2, subtopicCode: '2.2.2', title: 'Cómo crear un rincón de calma y aula inclusiva', channelHint: 'Aula Montessori', durationHint: '10–14 min', focus: 'Espacio de autorregulación sensorial y señalización clara.', url: yt('rincon de la calma aula inclusiva preescolar como hacer') },
  { id: 'VE2.2.3', moduleNumber: 2, subtopicCode: '2.2.3', title: 'Comunicación empática con familias y especialistas', channelHint: 'Psicología Educativa', durationHint: '10–15 min', focus: 'Cómo dar retroalimentación objetiva sin etiquetar al menor.', url: yt('comunicacion colaborativa padres especialistas necesidades educativas especiales') },

  // Materia 3 (5)
  { id: 'VE3.1.1', moduleNumber: 3, subtopicCode: '3.1.1', title: 'Teorías del juego: Piaget y Vygotsky explicados fácil', channelHint: 'Pedagogía Visual', durationHint: '10–15 min', focus: 'Juego funcional, simbólico, de reglas y Zona de Desarrollo Próximo.', url: yt('teorias del juego Piaget Vygotsky educacion inicial ejemplos') },
  { id: 'VE3.1.2', moduleNumber: 3, subtopicCode: '3.1.2', title: 'Etapas del juego social (solitario, paralelo y cooperativo)', channelHint: 'Educación Preescolar', durationHint: '8–12 min', focus: 'Evolución natural del juego según Mildred Parten (0–6 años).', url: yt('etapas del juego infantil solitario paralelo asociativo cooperativo') },
  { id: 'VE3.2.1', moduleNumber: 3, subtopicCode: '3.2.1', title: 'Bandejas y juegos de estimulación sensorial caseros', channelHint: 'Actividades Infantiles', durationHint: '10–16 min', focus: 'Propuestas seguras con texturas, aromas y sonidos por edad.', url: yt('juegos de estimulacion sensorial bandejas sensoriales seguras bebes') },
  { id: 'VE3.2.2', moduleNumber: 3, subtopicCode: '3.2.2', title: 'Juego de rol, dramatización y uso de títeres en aula', channelHint: 'Didáctica Preescolar', durationHint: '10–15 min', focus: 'Fomento del lenguaje, empatía y resolución de conflictos.', url: yt('juego simbolico rol dramatizacion titeres educacion inicial') },
  { id: 'VE3.2.3', moduleNumber: 3, subtopicCode: '3.2.3', title: 'Cómo elegir juguetes didácticos seguros y abiertos', channelHint: 'Montessori en Casa', durationHint: '10–14 min', focus: 'Criterios de edad, tamaño seguro anti-asfixia y desinfección.', url: yt('como elegir juguetes didacticos seguros por edad primera infancia') },

  // Materia 4 (5)
  { id: 'VE4.1.1', moduleNumber: 4, subtopicCode: '4.1.1', title: 'Requerimientos nutricionales de 0 a 6 años', channelHint: 'Nutrición Pediátrica MX', durationHint: '12–16 min', focus: 'Plato del Bien Comer infantil y alimentos no aptos <12 meses.', url: yt('nutricion infantil requerimientos por etapas lactancia primera infancia') },
  { id: 'VE4.1.2', moduleNumber: 4, subtopicCode: '4.1.2', title: 'Lactancia materna y manejo seguro en guarderías', channelHint: 'Asesoría de Lactancia', durationHint: '12–18 min', focus: 'Beneficios inmunológicos, refrigeración y baño María.', url: yt('importancia leche materna conservacion banco de leche guarderia') },
  { id: 'VE4.2.1', moduleNumber: 4, subtopicCode: '4.2.1', title: 'Inicio de alimentación complementaria y ablactación (6 m)', channelHint: 'Pediatría al Día', durationHint: '14–20 min', focus: 'Señales de madurez, introducción de alérgenos y BLW seguro.', url: yt('alimentacion complementaria ablactacion 6 meses pediatria mexico') },
  { id: 'VE4.2.2', moduleNumber: 4, subtopicCode: '4.2.2', title: 'Cómo armar menús y porciones infantiles equilibradas', channelHint: 'Nutrición Escolar', durationHint: '12–16 min', focus: 'Porciones visuales con la mano y planificación semanal.', url: yt('menus y porciones infantiles saludables 1 a 5 anos') },
  { id: 'VE4.2.3', moduleNumber: 4, subtopicCode: '4.2.3', title: 'Prevención de obesidad y relación sana con la comida', channelHint: 'Salud Infantil MX', durationHint: '10–14 min', focus: 'Alimentación perceptiva y respeto a señales de saciedad.', url: yt('prevencion obesidad infantil habitos saludables comedor escolar') },

  // Materia 5 (4)
  { id: 'VE5.1.1', moduleNumber: 5, subtopicCode: '5.1.1', title: 'Baño del recién nacido, higiene y cambio de pañal seguro', channelHint: 'Enfermería Pediátrica', durationHint: '12–18 min', focus: 'Temperatura del agua, sujeción y limpieza del cordón umbilical.', url: yt('como banar recien nacido cambio de panal higiene puericultura') },
  { id: 'VE5.1.2', moduleNumber: 5, subtopicCode: '5.1.2', title: 'Filtro sanitario, vacunación y sueño seguro en bebés', channelHint: 'Pediatría Preventiva', durationHint: '10–15 min', focus: 'Prevención de infecciones y postura boca arriba al dormir.', url: yt('prevencion enfermedades comunes guarderia sueno seguro lactantes') },
  { id: 'VE5.2.1', moduleNumber: 5, subtopicCode: '5.2.1', title: 'Medición de peso, talla, perímetro cefálico y curvas OMS', channelHint: 'Puericultura Práctica', durationHint: '12–16 min', focus: 'Técnica correcta y registro en percentiles de crecimiento.', url: yt('control crecimiento peso talla perimetro cefalico curvas OMS') },
  { id: 'VE5.2.2', moduleNumber: 5, subtopicCode: '5.2.2', title: 'Signos de alarma en lactantes y protocolo de aviso', channelHint: 'Primeros Auxilios Infantiles', durationHint: '10–15 min', focus: 'Fiebre, deshidratación, dificultad respiratoria y letargo.', url: yt('signos de alerta recien nacido lactante cuando llevar urgencias') },

  // Materia 6 (4)
  { id: 'VE6.1.1', moduleNumber: 6, subtopicCode: '6.1.1', title: 'Etapas del desarrollo de Freud y Erikson explicadas', channelHint: 'Psicología del Desarrollo', durationHint: '12–18 min', focus: 'Confianza, autonomía e iniciativa aplicadas en el aula.', url: yt('teorias del desarrollo Freud Erikson infancia temprana') },
  { id: 'VE6.1.2', moduleNumber: 6, subtopicCode: '6.1.2', title: 'Desarrollo psicosocial y cognitivo de 0 a 6 años', channelHint: 'Psicopedagogía Hoy', durationHint: '12–16 min', focus: 'Comprensión del egocentrismo natural y tiempos de atención.', url: yt('desarrollo psicosocial y cognitivo primera infancia 0 a 6 anos') },
  { id: 'VE6.2.1', moduleNumber: 6, subtopicCode: '6.2.1', title: 'Los 4 tipos de apego (Bowlby y Ainsworth)', channelHint: 'Psicología Infantil', durationHint: '10–16 min', focus: 'Apego seguro vs. inseguro y rituales de adaptación escolar.', url: yt('tipos de apego infantil Bowlby Ainsworth ejemplos') },
  { id: 'VE6.2.2', moduleNumber: 6, subtopicCode: '6.2.2', title: 'Regulación emocional y acompañamiento de rabietas', channelHint: 'Disciplina Positiva', durationHint: '10–15 min', focus: 'Co-regulación, validación y calma para aprender mejor.', url: yt('impacto emociones desarrollo infantil como acompanar rabietas') },

  // Materia 7 (4)
  { id: 'VE7.1.1', moduleNumber: 7, subtopicCode: '7.1.1', title: 'Higiene y manipulación segura de alimentos (NOM-251)', channelHint: 'Inocuidad Alimentaria', durationHint: '12–18 min', focus: 'Prevención de contaminación cruzada y lavado clínico de manos.', url: yt('NOM 251 higiene manipulacion segura de alimentos cocina infantil') },
  { id: 'VE7.1.2', moduleNumber: 7, subtopicCode: '7.1.2', title: 'Cocción al vapor, congelación y conservación de papillas', channelHint: 'Cocina Infantil Saludable', durationHint: '10–14 min', focus: 'Conservación de nutrientes, etiquetado PEPS y cadena de frío.', url: yt('tecnicas coccion conservacion congelar papillas bebe seguras') },
  { id: 'VE7.2.1', moduleNumber: 7, subtopicCode: '7.2.1', title: 'Recetas nutritivas de papillas sin sal ni azúcar', channelHint: 'Alimentación Infantil MX', durationHint: '10–15 min', focus: 'Combinaciones de hierro, vitamina C y grasas saludables.', url: yt('recetas papillas nutritivas bebes 6 a 12 meses sin sal ni azucar') },
  { id: 'VE7.2.2', moduleNumber: 7, subtopicCode: '7.2.2', title: 'Progresión de texturas y cortes seguros por edad', channelHint: 'Nutrición Pediátrica', durationHint: '12–16 min', focus: 'Del puré suave a trozos blandos evitando atragantamiento.', url: yt('progresion texturas alimentos bebes cortes seguros anti atragantamiento') },

  // Materia 8 (4)
  { id: 'VE8.1.1', moduleNumber: 8, subtopicCode: '8.1.1', title: 'Hitos motrices gruesos: giro, gateo y primeros pasos', channelHint: 'Psicomotricidad Infantil', durationHint: '12–16 min', focus: 'Beneficios del gateo cruzado y marcha respetuosa.', url: yt('habilidades motrices gruesas giro gateo caminar estimulacion') },
  { id: 'VE8.1.2', moduleNumber: 8, subtopicCode: '8.1.2', title: 'Circuitos de equilibrio y coordinación para niños', channelHint: 'Educación Física Inicial', durationHint: '10–15 min', focus: 'Juegos con aros, líneas, túneles y ritmo musical.', url: yt('circuitos equilibrio coordinacion motricidad gruesa preescolar') },
  { id: 'VE8.2.1', moduleNumber: 8, subtopicCode: '8.2.1', title: 'Coordinación ojo-mano, pinza digital y garabateo', channelHint: 'Terapia Ocupacional', durationHint: '10–15 min', focus: 'Evolución del agarre y preparación natural para escribir.', url: yt('motricidad fina coordinacion ojo mano pinza garabateo preescolar') },
  { id: 'VE8.2.2', moduleNumber: 8, subtopicCode: '8.2.2', title: 'Ejercicios divertidos para fortalecer manos y dedos', channelHint: 'Actividades Montessori', durationHint: '10–14 min', focus: 'Plastilina casera, rasgado, boleado, pinzas y trasvase.', url: yt('ejercicios fortalecer manos dedos motricidad fina ninos') },

  // Materia 9 (4)
  { id: 'VE9.1.1', moduleNumber: 9, subtopicCode: '9.1.1', title: 'Normatividad y seguridad para guarderías y CENDI en México', channelHint: 'Gestión Escolar MX', durationHint: '14–20 min', focus: 'Protección Civil, Ley 5 de Junio, ratios y requisitos SEP.', url: yt('normatividad licencias seguridad CENDI guarderias mexico proteccion civil') },
  { id: 'VE9.1.2', moduleNumber: 9, subtopicCode: '9.1.2', title: 'Organigrama y funciones del personal en un CENDI', channelHint: 'Administración Educativa', durationHint: '10–14 min', focus: 'Coordinación entre dirección, docente, asistente, nutrición y salud.', url: yt('estructura organizacional funciones personal CENDI guarderia') },
  { id: 'VE9.2.1', moduleNumber: 9, subtopicCode: '9.2.1', title: 'Organización de aula por rincones de aprendizaje seguros', channelHint: 'Diseño Educativo Inicial', durationHint: '10–15 min', focus: 'Zonas tranquilas vs. activas, visibilidad y prevención de accidentes.', url: yt('rincones de aprendizaje seguridad aula educacion inicial preescolar') },
  { id: 'VE9.2.2', moduleNumber: 9, subtopicCode: '9.2.2', title: 'Cómo elaborar planeación anual y diaria en preescolar/CENDI', channelHint: 'Planeación SEP Inicial', durationHint: '12–18 min', focus: 'Rutina diaria flexible, calendario anual y evaluación por competencias.', url: yt('planeacion anual y diaria educacion inicial CENDI preescolar') },
];

export function getEduVideosForModule(moduleNumber: number): EduVideoRef[] {
  return EDU_VIDEOS.filter((v) => v.moduleNumber === moduleNumber);
}

export function getEduVideosForSubtopic(subtopicCode: string): EduVideoRef[] {
  return EDU_VIDEOS.filter((v) => v.subtopicCode === subtopicCode);
}
