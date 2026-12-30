export interface GuideStep {
  title: string;
  detail: string;
  tip?: string;
}

export interface GuideSection {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  whereToClick: string;
  steps: GuideStep[];
  warning?: string;
}

export const CAMPANAS_GUIDE_META = {
  title: 'Guía Paso a Paso · Gestor de Campañas WhatsApp',
  subtitle: 'Manual práctico para Secretarias y Personal de Inscripciones',
  institution: 'Colegio de Bachilleres de Saltillo / COBARA',
  url: 'prepaenlinea.com.mx/campanas/',
  updatedLabel: 'Campaña Enero · Generación Egreso Julio 2027',
};

export const CAMPANAS_GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'acceso',
    code: '1',
    title: 'Entrar al sistema y elegir el plantel correcto',
    subtitle: 'Lo primero que debes revisar cada mañana antes de capturar o enviar mensajes.',
    whereToClick: 'Barra superior azul oscuro',
    steps: [
      {
        title: 'Abre el sistema en la computadora',
        detail: 'Entra a prepaenlinea.com.mx/campanas/ desde Google Chrome o Microsoft Edge e inicia sesión con tu cuenta autorizada.',
      },
      {
        title: 'Revisa el botón amarillo del plantel arriba',
        detail: 'Asegúrate de tener seleccionado tu plantel correcto: "Saltillo" o "Ramos Arizpe". Todo lo que subas, captures o imprimas se guarda en el plantel que esté activo en amarillo.',
        tip: 'Si ves "Plantel: Colegio de Bachilleres de Saltillo" arriba a la derecha, estás trabajando en Saltillo.',
      },
      {
        title: 'Usa "Sincronizar" si otra compañera subió fichas',
        detail: 'Cuando dos personas trabajan al mismo tiempo, presiona el botón "Sincronizar" (arriba a la derecha) para ver los registros más recientes.',
      },
      {
        title: 'Al terminar tu turno, cierra sesión',
        detail: 'Haz clic en "Salir" (arriba a la derecha), especialmente si usas una computadora compartida.',
      },
    ],
  },
  {
    id: 'imprimir-qr',
    code: '2',
    title: 'Imprimir fichas vacías con Folio y QR (para secundarias)',
    subtitle: 'Genera talonarios listos para repartir en escuelas secundarias.',
    whereToClick: 'Botón "Imprimir Fichas QR" o pestaña "Imprimir Fichas (Folio y QR)"',
    steps: [
      {
        title: 'Abre el generador de talonarios',
        detail: 'Dentro de "Secundarias · Egreso Julio 2027", pulsa "Imprimir Fichas QR" (arriba) o entra a la pestaña "Imprimir Fichas (Folio y QR)".',
      },
      {
        title: 'Anota el prefijo, folio inicial y cantidad',
        detail: 'Deja el prefijo sugerido del plantel, indica en qué número empieza (por ejemplo, si ya imprimiste hasta el 100, ahora pon 101) y elige cuántas fichas necesitas (hay botones rápidos de 10, 20, 40, 50 y 100).',
        tip: 'Lleva una libreta o nota del último folio impreso para no repetir números entre visitas.',
      },
      {
        title: 'Genera e imprime el PDF tamaño Carta',
        detail: 'El sistema descarga un PDF con 2 fichas por hoja y línea de corte al centro. Cada ficha sale ya foliada y con su código QR vinculado al plantel.',
      },
    ],
    warning: 'No modifiques la casilla "URL destino del QR" a menos que Dirección te lo indique.',
  },
  {
    id: 'excel',
    code: '3',
    title: 'Subir fichas desde Excel o CSV',
    subtitle: 'La forma más rápida cuando ya tienes varias fichas capturadas en una hoja de cálculo.',
    whereToClick: 'Registro, Carga e Impresión de Fichas → "Subir Excel / CSV"',
    steps: [
      {
        title: 'Descarga el formato oficial',
        detail: 'Haz clic en "Machote Excel (.xlsx)" o en "Descargar Machote" para obtener la hoja limpia con los encabezados exactos.',
      },
      {
        title: 'Llena una fila por alumno',
        detail: 'Escribe Secundaria, Colonia de la escuela, Aspirante, Tel. Aspirante, Calle, Número, Colonia Domicilio, Padre/Tutor, Tel. Tutor y Asesor. Si hay columna "Plantel", escribe Saltillo o Ramos Arizpe.',
        tip: 'Captura los teléfonos a 10 dígitos sin guiones ni espacios (ejemplo: 8441234567).',
      },
      {
        title: 'Sube el archivo al sistema',
        detail: 'Pulsa el botón verde "Seleccionar Excel / CSV" y elige tu archivo (.xlsx, .xls o .csv). Las fichas se cargarán automáticamente a la tabla y quedarán guardadas en la nube.',
      },
      {
        title: 'Guarda respaldo cuando quieras',
        detail: 'El botón "Exportar Saltillo (.xlsx)" (o Ramos Arizpe) descarga una copia completa de todas las fichas y su estado actual.',
      },
    ],
  },
  {
    id: 'manual',
    code: '4',
    title: 'Capturar una ficha rápida a mano (en mostrador)',
    subtitle: 'Úsalo cuando solo te entregan 1, 2 o 3 fichas sueltas y no vale la pena abrir Excel.',
    whereToClick: 'Registro, Carga e Impresión de Fichas → "Captura Rápida de Ficha"',
    steps: [
      {
        title: 'Cambia a la pestaña "Captura Rápida de Ficha"',
        detail: 'Haz clic en la segunda pestaña dentro de la tarjeta "Registro, Carga e Impresión de Fichas".',
      },
      {
        title: 'Escribe los datos de la ficha física',
        detail: 'Anota el nombre del aspirante, secundaria, domicilio, padre/tutor y teléfono a 10 dígitos. Si vas a capturar varias fichas de la misma escuela, deja marcada la opción para conservar escuela y asesor.',
      },
      {
        title: 'Pulsa "Guardar Ficha"',
        detail: 'El alumno aparecerá de inmediato al final de la lista y también se agregará automáticamente a la cola de WhatsApp.',
      },
    ],
  },
  {
    id: 'qr-fotos',
    code: '5',
    title: 'Pasar fichas escritas a mano con fotos (QR Celular → PC)',
    subtitle: 'Evita teclear una por una: toma foto con tu celular, pásala directo a la PC y conviértela a tabla con Gemini.',
    whereToClick: 'Registro, Carga e Impresión de Fichas → "Fotos / Escaneo → Excel"',
    steps: [
      {
        title: 'Abre el código QR en tu computadora',
        detail: 'Entra a la pestaña "Fotos / Escaneo → Excel" (la tercera pestaña) y pulsa el botón azul "Abrir QR para Celular".',
      },
      {
        title: 'Escanea el QR con tu celular',
        detail: 'Abre la cámara de tu teléfono, apunta al QR y toca el enlace que aparece. Funciona con Wi-Fi o con datos móviles y no pide instalar apps ni contraseña en el celular.',
      },
      {
        title: 'Toma fotos de 5 a 8 fichas por toma',
        detail: 'En el cel, pulsa "Tomar foto de ficha". Tómalas de frente, con buena luz, planas sobre la mesa y sin que salga la sombra de tu mano o teléfono.',
        tip: 'Cada foto que tomas aparece al instante en la pantalla de tu computadora.',
      },
      {
        title: 'Copia la foto y la instrucción hacia Gemini',
        detail: 'En la PC, pulsa "Copiar" sobre la foto (o "Descargar todas") y abre gemini.google.com. Pega la foto con Ctrl + V, luego vuelve al sistema, pulsa "Copiar instrucción" y pégala también en Gemini.',
      },
      {
        title: 'Revisa teléfonos dudosos e importa la tabla',
        detail: 'Cuando Gemini te devuelva la tabla CSV, revisa si marcó algún número con "?" comparando con la foto. Copia la tabla, pégala en el cuadro derecho del Paso 2 y pulsa "Importar Tabla Pegada".',
      },
      {
        title: 'Cierra y limpia al terminar',
        detail: 'Cuando ya importaste todas tus fichas, pulsa "Cerrar y borrar sesión" para borrar las fotos temporales y dejar todo limpio.',
      },
    ],
    warning: 'Si un teléfono se ve borroso en la foto, verifícalo siempre antes de enviarlo por WhatsApp para no escribirle a otra persona.',
  },
  {
    id: 'whatsapp',
    code: '6',
    title: 'Enviar invitaciones por WhatsApp (tandas de 20 en 20)',
    subtitle: 'Envía mensajes personalizados sin saturar ni arriesgar la línea del plantel.',
    whereToClick: 'Tarjeta "Cola de Envío por WhatsApp (20 en 20) · Secundarias 2027"',
    steps: [
      {
        title: 'Elige a quién vas a escribir primero',
        detail: 'Usa los botones de arriba a la derecha: "Enviar a Padre / Tutor" (recomendado para inscripciones) o "Enviar a Aspirante".',
      },
      {
        title: 'Revisa o cambia el mensaje base',
        detail: 'En "Cargar plantilla sugerida..." puedes escoger un mensaje listo. Si editas el texto en el cuadro, se guarda automáticamente para tu plantel.',
      },
      {
        title: 'Envía de uno en uno siguiendo la cola',
        detail: 'Haz clic en el botón de enviar de cada contacto para abrir WhatsApp con el mensaje ya escrito. Confirma el envío dentro de WhatsApp y regresa al sistema para el siguiente.',
      },
      {
        title: 'Respeta la pausa al llegar a 20 mensajes',
        detail: 'El contador muestra "Tanda #1: X/20". Al completar 20 envíos, descansa unos minutos antes de continuar con la siguiente tanda para proteger el número contra bloqueos.',
      },
    ],
    warning: 'No envíes más de 20 mensajes seguidos sin descanso y nunca uses números equivocados o sin consentimiento.',
  },
  {
    id: 'seguimiento',
    code: '7',
    title: 'Dar seguimiento, buscar alumnos y actualizar estados',
    subtitle: 'Lleva el control exacto de quién ya contestó, quién tiene cita y quién ya se inscribió.',
    whereToClick: 'Tabla de prospectos (parte inferior de Secundarias)',
    steps: [
      {
        title: 'Usa el buscador y los filtros',
        detail: 'Puedes filtrar por estado (Pendiente, Contactado, Respondió, Cita en plantel, Inscrito o Baja) o buscar por nombre, secundaria o folio.',
      },
      {
        title: 'Actualiza el estado en cuanto respondan',
        detail: 'Cambia el menú desplegable de la fila del alumno según su respuesta real (por ejemplo, de "Contactado" a "Respondió" o "Cita en plantel"). Así los contadores de arriba siempre muestran cifras reales.',
      },
      {
        title: 'Anota observaciones y guarda cambios',
        detail: 'Si el papá pidió que le llamen por la tarde o confirmó visita, escríbelo en las notas de su ficha y pulsa "Guardar cambios".',
      },
      {
        title: 'Descarga el reporte cuando Dirección lo pida',
        detail: 'Pulsa "Exportar Saltillo (.xlsx)" (o Ramos Arizpe) para obtener el Excel actualizado con todos los estados y notas.',
      },
    ],
  },
  {
    id: 'descargar-contactos',
    code: '8',
    title: 'Descargar contactos del celular (Android, Samsung, iPhone y PC)',
    subtitle: 'Cómo sacar los números telefónicos del celular del plantel para subirlos aquí sin teclear uno por uno.',
    whereToClick: 'Tu celular (app Contactos) o contacts.google.com / icloud.com',
    steps: [
      {
        title: 'En Android (Google Contactos)',
        detail: 'Abre la app "Contactos" → toca "Corregir y administrar" (o el menú ≡ arriba a la izquierda) → "Exportar a un archivo" (o Ajustes → Exportar). Elige la cuenta Gmail o "Teléfono" y guarda el archivo .vcf en Descargas.',
        tip: 'Si tienes contactos personales mezclados, crea antes una etiqueta llamada "Prospectos" para exportar solo esos.',
      },
      {
        title: 'En Samsung Galaxy',
        detail: 'Abre la app "Contactos" → menú ≡ → "Administrar contactos" → "Importar o exportar contactos" → "Exportar" → "Almacenamiento interno" (genera un archivo .vcf en Descargas).',
      },
      {
        title: 'En iPhone (iCloud desde la PC o directo en el celular)',
        detail: 'En la computadora entra a icloud.com/contacts → selecciona los contactos (o engranaje ⚙ → "Seleccionar todos") → engranaje ⚙ → "Exportar vCard…" para bajar el archivo .vcf. En iPhone también puedes ir a Contactos → Listas → mantener presionada la lista → "Exportar".',
      },
      {
        title: 'Desde Google Contacts en la computadora (Excel / CSV)',
        detail: 'Entra a contacts.google.com con el Gmail del plantel → selecciona los contactos o etiqueta → pulsa "Exportar" → elige "CSV de Google" (se puede abrir en Excel para completar o limpiar filas antes de subirlo).',
        tip: 'El archivo .vcf o .csv te lo puedes enviar por WhatsApp Web o correo a la computadora de inscripciones.',
      },
    ],
    warning: 'No borres los contactos originales del celular; exportar solo crea una copia segura.',
  },
  {
    id: 'general',
    code: '9',
    title: 'Ruta completa: subir contactos, completar registros y enviar mensajes',
    subtitle: 'Proceso de principio a fin dentro de "Campaña General WhatsApp": desde la descarga de números hasta el registro de respuestas.',
    whereToClick: 'Pestaña superior "Campaña General WhatsApp"',
    steps: [
      {
        title: 'Paso 1 · Abre "Campaña General WhatsApp" y elige o crea la campaña',
        detail: 'Haz clic en la pestaña "Campaña General WhatsApp". En "Campaña activa" selecciona la lista del mes o pulsa "Nueva campaña" (ejemplo: Inscripciones Enero Saltillo).',
      },
      {
        title: 'Paso 2 · Sube tu lista de teléfonos (.vcf, Excel/CSV o pegada)',
        detail: 'En el panel derecho "Importar Prospectos del Teléfono o Excel", elige "Celular (.vcf)" para el archivo del teléfono, "Excel / CSV" para hojas de cálculo o Google Contacts, "Pegar lista" para renglones copiados, o "Manual" para un solo número.',
        tip: 'El sistema limpia automáticamente prefijos (+52, guiones, espacios), valida que sean 10 dígitos y omite duplicados.',
      },
      {
        title: 'Paso 3 · Completa y revisa todos los registros',
        detail: 'En la tabla inferior revisa que cada fila tenga nombre, teléfono a 10 dígitos, plantel y modalidad/interés. Si faltó algún dato o número, corrígelo o agrégalo con la pestaña "Manual" antes de iniciar el envío.',
      },
      {
        title: 'Paso 4 · Redacta el mensaje personalizado',
        detail: 'Escoge una plantilla o escribe tu invitación usando las etiquetas {nombre}, {plantel} y {modalidad}. El sistema las reemplaza automáticamente por los datos de cada prospecto.',
      },
      {
        title: 'Paso 5 · Envía en tandas seguras de 20 en 20',
        detail: 'Ajusta "Lote: 20" y "Pausa:" (12 segundos o más). En la "Cola de Envío Controlado" pulsa enviar para abrir WhatsApp con el mensaje listo, confirma el envío en WhatsApp y continúa con el siguiente respetando el descanso entre tandas.',
      },
      {
        title: 'Paso 6 · Actualiza respuestas y guarda respaldo en Excel',
        detail: 'Conforme contesten, cambia el estado de cada prospecto a "Respondió", "Inscrito" o "Baja (No enviar)". Al finalizar el día pulsa "Exportar Excel (CSV)" para conservar copia del avance.',
      },
    ],
    warning: 'Respeta siempre el horario recomendado (9:00 a 19:00) y las pausas entre tandas de 20 mensajes para cuidar el número del plantel.',
  },
];

export const DAILY_CHECKLIST = [
  'Abrir prepaenlinea.com.mx/campanas/, revisar que el plantel correcto esté en amarillo y pulsar "Sincronizar".',
  'Revisar en la tabla qué alumnos quedaron en "Respondió" o "Cita en plantel" para dar seguimiento primero.',
  'Subir fichas nuevas (por Excel, Captura Rápida o Fotos con QR) y revisar teléfonos a 10 dígitos.',
  'Enviar 1 tanda controlada de hasta 20 WhatsApps al Padre / Tutor, esperar unos minutos antes de otra tanda.',
  'Actualizar el estado de cada alumno que conteste y cerrar las sesiones QR abiertas al final del día.',
  'Descargar respaldo en Excel al cierre de la semana ("Exportar Saltillo / Ramos Arizpe (.xlsx)").',
];

export const QUICK_TROUBLESHOOTING = [
  {
    problem: 'No veo un botón nuevo o un cambio reciente en la página',
    solution: 'Presiona Ctrl + F5 en la computadora para recargar limpiando la caché del navegador.',
  },
  {
    problem: 'El celular dice "Sesión no disponible" al escanear el QR',
    solution: 'Significa que la sesión ya se cerró en la PC. Pulsa "Abrir QR para Celular" de nuevo para generar un QR nuevo.',
  },
  {
    problem: 'No veo las fichas que capturó otra compañera',
    solution: 'Revisa que ambas estén en el mismo plantel (Saltillo o Ramos Arizpe) y pulsa "Sincronizar".',
  },
  {
    problem: 'Gemini puso un signo "?" en un teléfono escrito a mano',
    solution: 'Abre la foto en grande en tu PC (clic sobre la imagen), lee el número correcto y corrígelo antes de pulsar "Importar Tabla Pegada".',
  },
  {
    problem: 'WhatsApp tarda en abrir o me preocupa bloquear la línea',
    solution: 'Detente unos minutos al completar 20 envíos, verifica que el teléfono tenga 10 dígitos y continúa más tarde.',
  },
];
