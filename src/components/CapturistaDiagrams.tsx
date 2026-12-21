import React from 'react';

interface CapturistaDiagramProps {
  programNum: number;
}

export const CapturistaDiagram: React.FC<CapturistaDiagramProps> = ({ programNum }) => {
  if (programNum === 1) {
    return (
      <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Diagrama de jerarquía de carpetas y mantenimiento de Windows">
        <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
        <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Flujo de administración y mantenimiento en Windows</text>
        <g transform="translate(24,48)">
          <rect width="160" height="118" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="14" y="24" fill="#1D4ED8" fontSize="11" fontWeight="700">1. Estructura</text>
          <text x="14" y="46" fill="#334155" fontSize="11" fontFamily="JetBrains Mono, monospace">C:\Oficina\</text>
          <text x="22" y="66" fill="#475569" fontSize="10.5" fontFamily="JetBrains Mono, monospace">├ Documentos</text>
          <text x="22" y="83" fill="#475569" fontSize="10.5" fontFamily="JetBrains Mono, monospace">├ Hojas_Calculo</text>
          <text x="22" y="100" fill="#475569" fontSize="10.5" fontFamily="JetBrains Mono, monospace">└ Respaldos</text>
        </g>
        <path d="M188 107 H212" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#capArr)" />
        <g transform="translate(216,48)">
          <rect width="155" height="118" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="14" y="24" fill="#1D4ED8" fontSize="11" fontWeight="700">2. Compresión</text>
          <rect x="14" y="42" width="127" height="28" rx="5" fill="#EFF6FF" stroke="#BFDBFE" />
          <text x="77" y="60" textAnchor="middle" fill="#1E40AF" fontSize="11" fontFamily="JetBrains Mono, monospace">Lote.zip / .7z</text>
          <text x="14" y="90" fill="#475569" fontSize="10.5">Empaqueta, ahorra</text>
          <text x="14" y="105" fill="#475569" fontSize="10.5">espacio y envía intacto.</text>
        </g>
        <path d="M375 107 H399" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#capArr)" />
        <g transform="translate(403,48)">
          <rect width="155" height="118" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="14" y="24" fill="#1D4ED8" fontSize="11" fontWeight="700">3. Disco sano</text>
          <text x="14" y="48" fill="#334155" fontSize="11">• Liberador espacio</text>
          <text x="14" y="68" fill="#334155" fontSize="11">• CHKDSK / errores</text>
          <text x="14" y="88" fill="#334155" fontSize="11">• Optimizar (TRIM)</text>
          <text x="14" y="106" fill="#64748B" fontSize="10">Sin formatear datos</text>
        </g>
        <path d="M562 107 H586" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#capArr)" />
        <g transform="translate(590,48)">
          <rect width="146" height="118" rx="8" fill="#ECFDF5" stroke="#A7F3D0" />
          <text x="14" y="24" fill="#047857" fontSize="11" fontWeight="700">4. Seguridad</text>
          <text x="14" y="49" fill="#065F46" fontSize="11">Defender activo</text>
          <text x="14" y="69" fill="#065F46" fontSize="11">Regla 3-2-1</text>
          <text x="14" y="89" fill="#065F46" fontSize="11">Expulsión segura</text>
          <text x="14" y="106" fill="#047857" fontSize="10">de USB y SSD</text>
        </g>
        <defs>
          <marker id="capArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
          </marker>
        </defs>
      </svg>
    );
  }

  if (programNum === 2) {
    return (
      <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Diagrama de conexión segura a Internet">
        <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
        <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Ruta de conexión y capas de seguridad en Internet</text>
        {[
          { x: 24, w: 120, title: 'Estación PC', sub: 'Navegador Edge', sub2: 'Antivirus activo', bg: '#FFFFFF', stroke: '#CBD5E1', accent: '#0369A1' },
          { x: 172, w: 120, title: 'Módem / Router', sub: 'Wi-Fi / Ethernet', sub2: 'Clave WPA2/WPA3', bg: '#FFFFFF', stroke: '#CBD5E1', accent: '#0369A1' },
          { x: 320, w: 120, title: 'Proveedor ISP', sub: 'Fibra / Cable', sub2: '(antes ADSL)', bg: '#FFFFFF', stroke: '#CBD5E1', accent: '#0369A1' },
          { x: 468, w: 120, title: 'Web HTTPS', sub: 'Candado SSL', sub2: 'Dominio real', bg: '#ECFDF5', stroke: '#A7F3D0', accent: '#047857' },
          { x: 616, w: 120, title: 'Servicios', sub: 'Correo · Meet', sub2: 'Banca · Cursos', bg: '#EFF6FF', stroke: '#BFDBFE', accent: '#1D4ED8' },
        ].map((box, i, arr) => (
          <g key={box.title}>
            <rect x={box.x} y="54" width={box.w} height="92" rx="8" fill={box.bg} stroke={box.stroke} />
            <text x={box.x + box.w / 2} y="82" textAnchor="middle" fill={box.accent} fontSize="12" fontWeight="700">{box.title}</text>
            <text x={box.x + box.w / 2} y="106" textAnchor="middle" fill="#334155" fontSize="10.5">{box.sub}</text>
            <text x={box.x + box.w / 2} y="124" textAnchor="middle" fill="#64748B" fontSize="10">{box.sub2}</text>
            {i < arr.length - 1 && (
              <path d={`M ${box.x + box.w + 3} 100 H ${box.x + box.w + 25}`} stroke="#0369A1" strokeWidth="2" markerEnd="url(#netArr)" />
            )}
          </g>
        ))}
        <text x="24" y="170" fill="#475569" fontSize="10.5">Regla de oro: nunca abrir ejecutables sospechosos ni ingresar claves bancarias desde enlaces enviados por correo.</text>
        <defs>
          <marker id="netArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369A1" />
          </marker>
        </defs>
      </svg>
    );
  }

  if (programNum === 3) {
    return (
      <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Anatomía de una fórmula de Excel">
        <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
        <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Anatomía de una fórmula y flujo de datos en Excel</text>
        <rect x="24" y="48" width="712" height="56" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="44" y="83" fill="#047857" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">=</text>
        <text x="64" y="83" fill="#1D4ED8" fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">SI</text>
        <text x="94" y="83" fill="#0F1B2D" fontSize="22" fontFamily="JetBrains Mono, monospace">(</text>
        <text x="110" y="83" fill="#0369A1" fontSize="22" fontWeight="600" fontFamily="JetBrains Mono, monospace">PROMEDIO(C2:E2)&gt;=7</text>
        <text x="368" y="83" fill="#64748B" fontSize="22" fontFamily="JetBrains Mono, monospace">,</text>
        <text x="386" y="83" fill="#047857" fontSize="22" fontFamily="JetBrains Mono, monospace">&quot;Aprobado&quot;</text>
        <text x="530" y="83" fill="#64748B" fontSize="22" fontFamily="JetBrains Mono, monospace">,</text>
        <text x="548" y="83" fill="#B45309" fontSize="22" fontFamily="JetBrains Mono, monospace">&quot;Revisar&quot;</text>
        <text x="670" y="83" fill="#0F1B2D" fontSize="22" fontFamily="JetBrains Mono, monospace">)</text>
        <text x="42" y="130" fill="#047857" fontSize="11" fontWeight="600">Inicio</text>
        <text x="62" y="145" fill="#475569" fontSize="10">Obligatorio</text>
        <text x="132" y="130" fill="#1D4ED8" fontSize="11" fontWeight="600">Función + Operador</text>
        <text x="132" y="145" fill="#475569" fontSize="10">Rango contiguo C2:E2</text>
        <text x="386" y="130" fill="#047857" fontSize="11" fontWeight="600">Valor si verdadero</text>
        <text x="386" y="145" fill="#475569" fontSize="10">Texto entre comillas</text>
        <text x="548" y="130" fill="#B45309" fontSize="11" fontWeight="600">Valor si falso</text>
        <text x="548" y="145" fill="#475569" fontSize="10">Alternativa automática</text>
        <text x="24" y="172" fill="#475569" fontSize="10.5">Referencia relativa: C2 · Referencia absoluta fija: $F$2 · Separador según región de Office (coma o punto y coma).</text>
      </svg>
    );
  }

  if (programNum === 4) {
    return (
      <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Estructura de documento formal con secciones en Word">
        <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
        <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Arquitectura profesional de un documento multipágina en Word</text>
        {[
          { x: 36, w: 120, h: 118, title: 'Sección 1', body: 'Portada limpia\nSin número\n(1ª pág. dif.)' },
          { x: 206, w: 120, h: 118, title: 'Sección 2', body: 'Vertical · Carta\nMárgenes 2.5 cm\nÍndice tabulado' },
          { x: 376, w: 170, h: 96, title: 'Sección 3 (Horizontal)', body: 'Tabla amplia de horarios\nEncabezado repetido\nBordes sutiles' },
          { x: 596, w: 124, h: 118, title: 'Salida PDF', body: 'Ortografía F7\nContraseña\nVista previa' },
        ].map((p, i) => (
          <g key={p.title}>
            <rect x={p.x} y={i === 2 ? 62 : 48} width={p.w} height={p.h} rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
            <rect x={p.x} y={i === 2 ? 62 : 48} width={p.w} height="22" rx="6" fill="#EEF2FF" />
            <text x={p.x + p.w / 2} y={(i === 2 ? 62 : 48) + 15} textAnchor="middle" fill="#4338CA" fontSize="10.5" fontWeight="700">{p.title}</text>
            {p.body.split('\n').map((line, li) => (
              <text key={line} x={p.x + p.w / 2} y={(i === 2 ? 62 : 48) + 46 + li * 18} textAnchor="middle" fill="#334155" fontSize="10.5">{line}</text>
            ))}
          </g>
        ))}
        <text x="181" y="110" textAnchor="middle" fill="#4338CA" fontSize="10" fontWeight="700">Salto</text>
        <text x="351" y="110" textAnchor="middle" fill="#4338CA" fontSize="10" fontWeight="700">Salto</text>
        <text x="571" y="110" textAnchor="middle" fill="#4338CA" fontSize="10" fontWeight="700">PDF</text>
      </svg>
    );
  }

  if (programNum === 5) {
    return (
      <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Mapa de fila guía y dedos en mecanografía al tacto">
        <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
        <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Fila guía del teclado español (posición base sin mirar el teclado)</text>
        {[
          { k: 'A', finger: 'Meñique izq.', fill: '#DBEAFE', stroke: '#93C5FD', x: 38 },
          { k: 'S', finger: 'Anular izq.', fill: '#DCFCE7', stroke: '#86EFAC', x: 118 },
          { k: 'D', finger: 'Medio izq.', fill: '#FEF3C7', stroke: '#FCD34D', x: 198 },
          { k: 'F', finger: 'Índice izq. •', fill: '#E0E7FF', stroke: '#818CF8', x: 278 },
          { k: 'G H', finger: 'Alcance índ.', fill: '#F1F5F9', stroke: '#CBD5E1', x: 358 },
          { k: 'J', finger: 'Índice der. •', fill: '#E0E7FF', stroke: '#818CF8', x: 438 },
          { k: 'K', finger: 'Medio der.', fill: '#FEF3C7', stroke: '#FCD34D', x: 518 },
          { k: 'L', finger: 'Anular der.', fill: '#DCFCE7', stroke: '#86EFAC', x: 598 },
          { k: 'Ñ', finger: 'Meñique der.', fill: '#DBEAFE', stroke: '#93C5FD', x: 678 },
        ].map((key) => (
          <g key={key.k}>
            <rect x={key.x} y="48" width="66" height="58" rx="8" fill={key.fill} stroke={key.stroke} strokeWidth="1.5" />
            <text x={key.x + 33} y="82" textAnchor="middle" fill="#0F1B2D" fontSize="18" fontWeight="700" fontFamily="JetBrains Mono, monospace">{key.k}</text>
            <text x={key.x + 33} y="122" textAnchor="middle" fill="#475569" fontSize="9.5">{key.finger}</text>
          </g>
        ))}
        <rect x="206" y="138" width="348" height="32" rx="6" fill="#FFFFFF" stroke="#94A3B8" />
        <text x="380" y="158" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">Barra espaciadora — Ambos pulgares</text>
      </svg>
    );
  }

  if (programNum === 6) {
    return (
      <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Esquema de entrada, procesamiento, almacenamiento y salida">
        <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
        <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Arquitectura básica: Entrada · Procesamiento · Almacenamiento · Salida</text>
        <rect x="24" y="54" width="150" height="96" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="99" y="79" textAnchor="middle" fill="#1D4ED8" fontSize="12" fontWeight="700">Entrada</text>
        <text x="99" y="102" textAnchor="middle" fill="#334155" fontSize="11">Teclado · Mouse</text>
        <text x="99" y="120" textAnchor="middle" fill="#334155" fontSize="11">Escáner · Micrófono</text>
        <text x="99" y="138" textAnchor="middle" fill="#64748B" fontSize="10">Cámara web</text>

        <rect x="214" y="44" width="190" height="118" rx="8" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
        <text x="309" y="70" textAnchor="middle" fill="#1E40AF" fontSize="12" fontWeight="700">Unidad Central (CPU)</text>
        <text x="309" y="92" textAnchor="middle" fill="#1E3A8A" fontSize="11">Procesador + Tarjeta Madre</text>
        <text x="309" y="112" textAnchor="middle" fill="#1E3A8A" fontSize="11">Memoria RAM (temporal)</text>
        <text x="309" y="132" textAnchor="middle" fill="#475569" fontSize="10.5">Pila CMOS · Puertos · Fuente</text>

        <rect x="442" y="54" width="132" height="96" rx="8" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="508" y="79" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700">Almacena</text>
        <text x="508" y="102" textAnchor="middle" fill="#065F46" fontSize="11">SSD / NVMe</text>
        <text x="508" y="120" textAnchor="middle" fill="#065F46" fontSize="11">Disco Duro HDD</text>
        <text x="508" y="138" textAnchor="middle" fill="#047857" fontSize="10">USB / Nube</text>

        <rect x="606" y="54" width="130" height="96" rx="8" fill="#FFFFFF" stroke="#CBD5E1" />
        <text x="671" y="79" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="700">Salida</text>
        <text x="671" y="102" textAnchor="middle" fill="#334155" fontSize="11">Monitor</text>
        <text x="671" y="120" textAnchor="middle" fill="#334155" fontSize="11">Impresora</text>
        <text x="671" y="138" textAnchor="middle" fill="#64748B" fontSize="10">Bocinas · Proyector</text>

        <path d="M178 102 H210" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#hwArr)" />
        <path d="M408 102 H438" stroke="#047857" strokeWidth="2" markerEnd="url(#hwArr2)" />
        <path d="M578 102 H602" stroke="#475569" strokeWidth="2" markerEnd="url(#hwArr3)" />
        <defs>
          <marker id="hwArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" /></marker>
          <marker id="hwArr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#047857" /></marker>
          <marker id="hwArr3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" /></marker>
        </defs>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Flujo de diseño y proyección en PowerPoint">
      <rect x="0" y="0" width="760" height="190" rx="10" fill="#F8FAFC" stroke="#DDE4EE" />
      <text x="24" y="28" fill="#0F1B2D" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">Flujo profesional de creación y entrega en PowerPoint</text>
      {[
        { x: 24, t: '1. Patrón maestro', s: 'Tamaño 16:9, paleta,\nlogo y tipografía base.' },
        { x: 206, t: '2. Objetos limpios', s: 'Alinear, distribuir,\nagrupar (Ctrl+G) y 6×6.' },
        { x: 388, t: '3. Multimedia', s: 'Animación sobria,\naudio, video y F7.' },
        { x: 570, t: '4. Salida segura', s: 'F5 proyector, notas,\nfolletos y contraseña.' },
      ].map((step, i, arr) => (
        <g key={step.t}>
          <rect x={step.x} y="54" width="160" height="96" rx="8" fill="#FFFFFF" stroke={i === 3 ? '#F59E0B' : '#CBD5E1'} />
          <text x={step.x + 14} y="80" fill={i === 3 ? '#B45309' : '#1D4ED8'} fontSize="11.5" fontWeight="700">{step.t}</text>
          {step.s.split('\n').map((l, li) => (
            <text key={l} x={step.x + 14} y={106 + li * 18} fill="#334155" fontSize="11">{l}</text>
          ))}
          {i < arr.length - 1 && (
            <path d={`M ${step.x + 164} 102 H ${step.x + 178}`} stroke="#B45309" strokeWidth="2" markerEnd="url(#ppArr)" />
          )}
        </g>
      ))}
      <text x="24" y="172" fill="#475569" fontSize="10.5">Atajos de expositor: F5 iniciar · Shift+F5 diapositiva actual · B pantalla negra · W pantalla blanca · Esc salir.</text>
      <defs>
        <marker id="ppArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
        </marker>
      </defs>
    </svg>
  );
};
