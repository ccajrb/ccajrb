import React from 'react';
import { ZoomIn } from 'lucide-react';
import { getEduSubtopicPhoto } from '../data/asistenteEducativoGallery';

interface Props {
  subtopicCode: string;
  title: string;
  onZoomImage?: (payload: { src: string; title: string; caption: string }) => void;
}

const PLATE_INFO: Record<string, { badge: string; accent: string; chips: string[]; tip: string }> = {
  '1.1.1': { badge: 'Fundamentos', accent: '#C25E4A', chips: ['Neuroplasticidad', '0–6 años', 'Oportuna'], tip: 'Estimular respeta el ritmo; sobreestimular genera estrés.' },
  '1.1.2': { badge: 'Beneficios', accent: '#4E7E6C', chips: ['Lenguaje', 'Autonomía', 'Vínculo'], tip: 'El afecto cotidiano multiplica cada aprendizaje.' },
  '1.2.1': { badge: 'Cognitivo / Lenguaje', accent: '#C25E4A', chips: ['Alto contraste', 'Cuentos', 'Canciones'], tip: 'Nombra objetos y acciones mientras interactúas.' },
  '1.2.2': { badge: 'Socioemocional', accent: '#D4943A', chips: ['Espejo', 'Turnos', 'Calma'], tip: 'Agáchate a la altura visual del niño al saludar.' },
  '1.2.3': { badge: 'Físico / Motor', accent: '#1F2A3A', chips: ['Tummy time', 'Arrastre', 'Sin andadera'], tip: 'Evita forzar posturas antes de que el cuerpo esté listo.' },

  '2.1.1': { badge: 'Inclusión', accent: '#4E7E6C', chips: ['Accesible', 'Trato digno', 'Sin etiquetas'], tip: 'Siempre nombra primero a la persona, no la condición.' },
  '2.1.2': { badge: 'TEA', accent: '#C25E4A', chips: ['Pictogramas', 'Anticipación', 'Sensorial'], tip: 'El asistente observa y acompaña; nunca diagnostica.' },
  '2.1.3': { badge: 'Aprendizaje', accent: '#D4943A', chips: ['Atención', 'Secuencias', 'Bitácora'], tip: 'Registra hechos observables con fecha y contexto.' },
  '2.2.1': { badge: 'Enfoque DUA', accent: '#4E7E6C', chips: ['3 niveles', 'Material adaptado', 'Consigna breve'], tip: 'Todos participan en la meta grupal con el apoyo justo.' },
  '2.2.2': { badge: 'Aula Inclusiva', accent: '#C25E4A', chips: ['Rincón calma', 'Luz suave', 'Señalética'], tip: 'Un espacio predecible reduce ansiedad y crisis.' },
  '2.2.3': { badge: 'Familia / Red', accent: '#1F2A3A', chips: ['Empatía', 'Confidencial', 'Acuerdos'], tip: 'Inicia siempre destacando fortalezas del niño.' },

  '3.1.1': { badge: 'Teorías del Juego', accent: '#C25E4A', chips: ['Piaget', 'Vygotsky', 'Andamiaje'], tip: 'Acompaña el reto sin hacer la actividad por el niño.' },
  '3.1.2': { badge: 'Etapas Sociales', accent: '#4E7E6C', chips: ['Solitario', 'Paralelo', 'Cooperativo'], tip: 'Jugar al lado sin compartir es normal a los 2 años.' },
  '3.2.1': { badge: 'Sensorial', accent: '#D4943A', chips: ['5 sentidos', 'No tóxico', 'Lavable'], tip: 'En fase oral usa únicamente materiales seguros.' },
  '3.2.2': { badge: 'Dramatización', accent: '#C25E4A', chips: ['Roles', 'Títeres', 'Empatía'], tip: 'El juego simbólico ensaya emociones y lenguaje.' },
  '3.2.3': { badge: 'Material Seguro', accent: '#1F2A3A', chips: ['Sin piezas pequeñas', 'Juego abierto', 'Desinfección'], tip: 'Usa la prueba del cilindro anti-asfixia (<3 años).' },

  '4.1.1': { badge: 'Etapas Nutrición', accent: '#4E7E6C', chips: ['Hierro', 'Calcio', 'Cero azúcar <2a'], tip: 'Sin miel, sal ni leche entera de vaca antes del año.' },
  '4.1.2': { badge: 'Leche Materna', accent: '#C25E4A', chips: ['Exclusiva 6 m', 'Etiquetado', 'Baño María'], tip: 'Nunca calientes leche materna en microondas.' },
  '4.2.1': { badge: 'Ablactación', accent: '#D4943A', chips: ['6 meses', '4 señales', 'Alérgenos'], tip: 'Introduce variedad temprana respetando postura erguida.' },
  '4.2.2': { badge: 'Menús / Porciones', accent: '#4E7E6C', chips: ['Mano del niño', '5 días', 'Agua simple'], tip: 'Respeta el tamaño real del estómago infantil.' },
  '4.2.3': { badge: 'Hábitos Sanos', accent: '#1F2A3A', chips: ['Saciedad', 'Sin pantallas', 'Sin premios'], tip: 'No uses comida como castigo ni recompensa.' },

  '5.1.1': { badge: 'Higiene y Baño', accent: '#C25E4A', chips: ['36–37 °C', 'Sujeción total', 'Adelante→atrás'], tip: 'Jamás dejes solo al bebé sobre el cambiador o tina.' },
  '5.1.2': { badge: 'Prevención', accent: '#4E7E6C', chips: ['Filtro diario', 'Vacunas', 'Boca arriba'], tip: 'Cuna firme, sin almohadas ni peluches para dormir.' },
  '5.2.1': { badge: 'Somatometría', accent: '#D4943A', chips: ['Peso', 'Talla', 'Curvas OMS'], tip: 'Importa más la tendencia constante que un solo dato.' },
  '5.2.2': { badge: 'Signos Alerta', accent: '#1F2A3A', chips: ['Fiebre', 'Deshidratación', 'Aviso rápido'], tip: 'Activa de inmediato la ruta de notificación del CENDI.' },

  '6.1.1': { badge: 'Freud / Erikson', accent: '#C25E4A', chips: ['Confianza', 'Autonomía', 'Iniciativa'], tip: 'El cuidado sensible construye seguridad duradera.' },
  '6.1.2': { badge: 'Psicosocial', accent: '#4E7E6C', chips: ['Egocentrismo', 'Atención 5–15 m', 'Límites'], tip: 'Ajusta la duración de cada actividad a su edad.' },
  '6.2.1': { badge: 'Tipos de Apego', accent: '#D4943A', chips: ['Seguro', 'Evitativo', 'Ambivalente'], tip: 'Despedidas breves y sin escaparse generan confianza.' },
  '6.2.2': { badge: 'Emociones', accent: '#1F2A3A', chips: ['Validar', 'Co-regular', 'Respirar'], tip: 'Un niño en calma aprende mejor que uno en alerta.' },

  '7.1.1': { badge: 'NOM-251', accent: '#4E7E6C', chips: ['Manos 20 s', 'Cofia', 'Tablas color'], tip: 'Separa siempre crudos y cocidos para evitar cruces.' },
  '7.1.2': { badge: 'Cocción / Frío', accent: '#C25E4A', chips: ['Vapor', 'PEPS', '4–60 °C'], tip: 'Descongela en refrigeración, nunca a temperatura ambiente.' },
  '7.2.1': { badge: 'Recetas Reales', accent: '#D4943A', chips: ['Sin sal', 'Sin azúcar', 'Hierro + Vit C'], tip: 'Etiqueta siempre fecha e ingredientes alergénicos.' },
  '7.2.2': { badge: '4 Texturas', accent: '#1F2A3A', chips: ['Puré', 'Machacado', 'Corte seguro'], tip: 'Prueba de aplastado: debe ceder entre índice y pulgar.' },

  '8.1.1': { badge: 'Control Cuerpo', accent: '#C25E4A', chips: ['Giro', 'Gateo cruzado', 'Pies descalzos'], tip: 'Estar descalzo en piso seguro mejora el equilibrio.' },
  '8.1.2': { badge: 'Equilibrio', accent: '#4E7E6C', chips: ['Túnel', 'Línea recta', 'Ritmo'], tip: 'Alterna retos activos con respiraciones de cierre.' },
  '8.2.1': { badge: 'Ojo-Mano', accent: '#D4943A', chips: ['Pinza', 'Crayola gruesa', 'Garabateo'], tip: 'Evita planas rígidas antes de madurar la pinza.' },
  '8.2.2': { badge: 'Fuerza Manual', accent: '#1F2A3A', chips: ['Masa casera', 'Rasgado', 'Pinzas'], tip: 'Jugar con manos prepara la futura escritura.' },

  '9.1.1': { badge: 'Marco Legal', accent: '#1F2A3A', chips: ['SEP Coahuila', 'Protección Civil', 'Ratios'], tip: 'Entrega de menores únicamente a personas autorizadas.' },
  '9.1.2': { badge: 'Organigrama', accent: '#4E7E6C', chips: ['Roles claros', 'Trabajo equipo', 'Simulacros'], tip: 'Todo el personal debe conocer su rol ante emergencia.' },
  '9.2.1': { badge: 'Rincones Seguros', accent: '#C25E4A', chips: ['Visibilidad', 'Esquinas curvas', 'Rutas libres'], tip: 'Separa rincones tranquilos de zonas ruidosas.' },
  '9.2.2': { badge: 'Planeación', accent: '#D4943A', chips: ['Anual', 'Rutina diaria', 'Competencias'], tip: 'Equilibra juego libre, rutinas biológicas y exploración.' },
};

export const AsistenteEducativoTopicVisual: React.FC<Props> = ({
  subtopicCode,
  title,
  onZoomImage,
}) => {
  const info = PLATE_INFO[subtopicCode] ?? {
    badge: 'Lámina de Aula',
    accent: '#C25E4A',
    chips: ['Práctica', 'Seguridad', 'Acompañamiento'],
    tip: 'Adapta la actividad al ritmo individual de cada niño.',
  };
  const photo = getEduSubtopicPhoto(subtopicCode);

  return (
    <div className="overflow-hidden rounded-xl border border-[#E6DCD0] bg-[#FBF8F3]">
      <div
        className="flex items-center justify-between px-3 py-1.5 text-white"
        style={{ backgroundColor: info.accent }}
      >
        <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider">
          Lámina {subtopicCode}
        </span>
        <span className="text-[10.5px] font-semibold opacity-95">{info.badge}</span>
      </div>

      <button
        type="button"
        onClick={() =>
          onZoomImage?.({
            src: photo.src,
            title: `${subtopicCode} · ${title}`,
            caption: photo.caption,
          })
        }
        className="group relative block h-32 w-full overflow-hidden bg-[#1F2A3A] text-left"
        title="Ampliar fotografía para clase"
      >
        <img
          src={photo.src}
          alt={title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${photo.focus} transition duration-300 group-hover:scale-105`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A3A]/75 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2.5 right-10 truncate text-[10px] font-semibold text-white/95">
          {photo.caption}
        </span>
        <span className="absolute bottom-1.5 right-2 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-[#1F2A3A] shadow transition group-hover:bg-[#C25E4A] group-hover:text-white">
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </button>

      <div className="p-3 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {info.chips.map((chip) => (
            <span
              key={chip}
              className="rounded-md border border-[#E6DCD0] bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#1F2A3A]"
            >
              {chip}
            </span>
          ))}
        </div>
        <p className="text-[11px] leading-snug text-[#4E5A68]">
          <strong style={{ color: info.accent }}>Clave en aula:</strong> {info.tip}
        </p>
      </div>
    </div>
  );
};
