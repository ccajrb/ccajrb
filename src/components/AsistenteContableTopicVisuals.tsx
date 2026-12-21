import React from 'react';

interface PlateProps {
  subtopicCode: string;
  title: string;
}

interface PlateMeta {
  badge: string;
  accent: string;
  formula?: string;
  rows: [string, string][];
}

const PLATES: Record<string, PlateMeta> = {
  // Módulo 1
  '1.1.1': {
    badge: 'Perfil Estratégico',
    accent: '#0F766E',
    rows: [
      ['Antes (Manual)', 'Captura de pólizas en papel y archivo físico'],
      ['Ahora (Digital)', 'XML automatizado + lectura de KPIs'],
      ['Entregable Clave', 'Recomendaciones de margen y liquidez'],
    ],
  },
  '1.1.2': {
    badge: 'Marco Normativo',
    accent: '#102A26',
    rows: [
      ['Financiero', 'NIF (Postulados A-2, Estados Básicos)'],
      ['Fiscal Digital', 'CFF Art. 28 · RMF · Anexo 24'],
      ['Criterio', 'Conciliación contable vs. fiscal'],
    ],
  },
  '1.1.3': {
    badge: 'Nube Documental',
    accent: '#0F766E',
    formula: '/Cliente/2027/MM/01_XML · 02_Bancos · 03_Acuses',
    rows: [
      ['Plataformas', 'Google Drive · Dropbox · OneDrive'],
      ['Regla Nombres', 'AAAA-MM-DD_TIPO_FOLIO_RFC'],
      ['Permisos', 'Lectura / Edición por rol de equipo'],
    ],
  },
  '1.1.4': {
    badge: 'Seguridad & Ética',
    accent: '#B7791F',
    rows: [
      ['Llaves Críticas', 'Resguardo cifrado de e.firma y CSD'],
      ['Acceso Seguro', '2FA obligatorio + gestor de claves'],
      ['Respaldos', 'Regla 3-2-1 (3 copias, 2 medios, 1 nube)'],
    ],
  },
  '1.2.1': {
    badge: 'Ecuación Contable',
    accent: '#102A26',
    formula: 'ACTIVO  =  PASIVO  +  CAPITAL CONTABLE',
    rows: [
      ['Nivel 1 (Mayor)', '100 Activo · 200 Pasivo · 300 Capital'],
      ['Nivel 2–3', 'Subcuenta y auxiliar afectable'],
      ['Naturaleza', 'Deudora (A/G) vs. Acreedora (P/C/I)'],
    ],
  },
  '1.2.2': {
    badge: 'Partida Doble',
    accent: '#B7791F',
    formula: 'Σ CARGOS (Debe)  =  Σ ABONOS (Haber)',
    rows: [
      ['Póliza Ingreso', 'Cobros reales a cuenta de Bancos'],
      ['Póliza Egreso', 'Pagos efectivos y cheques/transferencias'],
      ['Póliza Diario', 'Provisiones, depreciaciones y ajustes'],
    ],
  },
  '1.2.3': {
    badge: 'Anatomía CFDI 4.0',
    accent: '#0F766E',
    rows: [
      ['Identificación', 'UUID · RFC Emisor/Receptor · Fecha'],
      ['Pago / Impuesto', 'PUE vs. PPD · Uso CFDI · IVA 16%'],
      ['Tipos', 'Ingreso · Egreso · Pago (REP) · Nómina'],
    ],
  },
  '1.2.4': {
    badge: 'Conciliación Bancos',
    accent: '#102A26',
    formula: 'Saldo Banco ± Tránsito = Saldo Auxiliar',
    rows: [
      ['Cruce CSV', 'Extracto bancario vs. pólizas 102.01'],
      ['Diferencias', 'Comisiones, intereses y depósitos en tránsito'],
      ['Cierre', 'Cédula cuadrada y póliza de ajuste'],
    ],
  },

  // Módulo 2
  '2.1.1': {
    badge: 'Setup Empresa',
    accent: '#0F766E',
    rows: [
      ['Datos Fiscales', 'RFC · Razón Social · Régimen Fiscal'],
      ['Calendario', 'Ejercicio 2027 · Periodos 1 al 12'],
      ['Catálogo SAT', 'Asignación de código agrupador'],
    ],
  },
  '2.1.2': {
    badge: 'Pólizas desde XML',
    accent: '#B7791F',
    rows: [
      ['Repositorio', 'Carga masiva de emitidos y recibidos'],
      ['Plantillas', 'Mapeo automático de cuentas e IVA'],
      ['Control UUID', 'Validación anti-duplicados y vigentes'],
    ],
  },
  '2.1.3': {
    badge: 'Reportes Automáticos',
    accent: '#102A26',
    rows: [
      ['Balanza', 'Saldos iniciales, cargos, abonos, final'],
      ['Resultados', 'Ingresos − Costos − Gastos = Utilidad'],
      ['Balance', 'Situación financiera cuadrada al cierre'],
    ],
  },
  '2.1.4': {
    badge: 'Anexo 24 SAT',
    accent: '#0F766E',
    formula: 'RFC + AÑO + MES + CT/BN.zip',
    rows: [
      ['Archivos XML', 'Catálogo (CT) y Balanza (BN/BC)'],
      ['Plazo Envío', 'Día 3 (PM) / Día 5 (PF) 2.° mes post.'],
      ['Validación', 'Sin errores de sintaxis ni RFC inválido'],
    ],
  },
  '2.2.1': {
    badge: 'Cartera Vencida',
    accent: '#B7791F',
    rows: [
      ['Cubetas', 'Vigente · 1–30 · 31–60 · 61–90 · +90 días'],
      ['Indicador', 'Días cartera (DSO) y % de morosidad'],
      ['Acción', 'Prioridad de cobro por monto vencido'],
    ],
  },
  '2.2.2': {
    badge: 'Declaraciones SAT',
    accent: '#102A26',
    rows: [
      ['Mensuales', 'Pago provisional ISR · IVA · DIOT'],
      ['Anuales', 'PM (marzo) · PF (abril)'],
      ['Cruce Base', 'Balanza vs. Visor de Facturas SAT'],
    ],
  },
  '2.2.3': {
    badge: 'Buzón Tributario',
    accent: '#0F766E',
    rows: [
      ['Activación', 'Correo + celular vigentes en Portal'],
      ['Constancias', 'Opinión 32-D y CSF actualizada'],
      ['Rutina', 'Monitoreo semanal de notificaciones'],
    ],
  },

  // Módulo 3
  '3.1.1': {
    badge: 'Cobranza & REP',
    accent: '#0F766E',
    rows: [
      ['Factura PPD', 'Exige Complemento de Pago al cobrar'],
      ['Plazo REP', 'A más tardar día 5 del mes siguiente'],
      ['Seguimiento', 'Recordatorio preventivo por WhatsApp/mail'],
    ],
  },
  '3.1.2': {
    badge: 'Inventarios NIF C-4',
    accent: '#102A26',
    formula: 'II + Compras − IF = Costo de Ventas',
    rows: [
      ['PEPS', 'Salen primero las capas más antiguas'],
      ['Promedio', 'Costo unitario ponderado en cada entrada'],
      ['Impacto', 'Afecta utilidad bruta e inventario final'],
    ],
  },
  '3.1.3': {
    badge: 'Depreciación LISR',
    accent: '#B7791F',
    formula: 'Cómputo 30% · Auto 25% · Mobiliario 10%',
    rows: [
      ['Contable', 'Basada en vida útil estimada (NIF C-6)'],
      ['Fiscal', 'Porcentaje máximo Art. 34 × INPC'],
      ['Póliza Auto', 'Cargo a gasto / abono dep. acumulada'],
    ],
  },
  '3.1.4': {
    badge: 'Centros de Costo',
    accent: '#0F766E',
    rows: [
      ['Segmentos', 'Administración · Ventas · Producción'],
      ['Prorrateo', 'Gastos compartidos (renta, luz, internet)'],
      ['Decisión', 'Rentabilidad real por área o proyecto'],
    ],
  },
  '3.2.1': {
    badge: 'Tesorería CxP',
    accent: '#102A26',
    rows: [
      ['Priorización', 'Nómina → Impuestos → Proveedor crítico'],
      ['Control', 'Autorización doble y UUID único'],
      ['Beneficio', 'Evita recargos y aprovecha descuentos'],
    ],
  },
  '3.2.2': {
    badge: 'Nómina Digital 1.2',
    accent: '#0F766E',
    rows: [
      ['Base', 'Salario Diario × Factor = SBC'],
      ['Deducciones', 'ISR retenido · Cuota IMSS · INFONAVIT'],
      ['Integración', 'CFDI timbrado + póliza automática'],
    ],
  },
  '3.2.3': {
    badge: 'Fiscal Nómina & PTU',
    accent: '#B7791F',
    rows: [
      ['Exentos', 'Deducibles al 47% o 53% (LISR Art. 28)'],
      ['Estatal', 'Impuesto Sobre Nómina (ISN) mensual'],
      ['PTU', '10% utilidad fiscal repartida con topes'],
    ],
  },

  // Módulo 4
  '4.1.1': {
    badge: 'Excel Avanzado',
    accent: '#0F766E',
    formula: 'BUSCARX · SUMAR.SI.CONJUNTO · Pivot',
    rows: [
      ['Limpieza', 'Datos crudos exportados del software'],
      ['Resumen', 'Tablas dinámicas + segmentadores mes'],
      ['Velocidad', 'Macros para reportes en un solo clic'],
    ],
  },
  '4.1.2': {
    badge: 'KPIs Ejecutivos',
    accent: '#102A26',
    rows: [
      ['Rentabilidad', 'Margen Bruto · Margen Neto · EBITDA'],
      ['Equilibrio', 'Costos fijos / Margen contribución'],
      ['Visual', 'Semáforos verde / ámbar / rojo vs meta'],
    ],
  },
  '4.1.3': {
    badge: 'Razones Financieras',
    accent: '#B7791F',
    formula: 'Razón Circulante = Activo Circ. / Pasivo Circ.',
    rows: [
      ['Vertical', 'Porcientos integrales (Ventas = 100%)'],
      ['Horizontal', 'Variación absoluta y % periodo vs ant.'],
      ['Ratios', 'Liquidez · Endeudamiento · ROE / ROA'],
    ],
  },
  '4.2.1': {
    badge: 'Determinación ISR/IVA',
    accent: '#0F766E',
    formula: 'IVA a cargo = Trasladado − Acreditable − Ret.',
    rows: [
      ['ISR PM', 'Ingresos nominales × Coef. utilidad'],
      ['ISR PF', 'Cobrados − Deducibles pagados (tarifa)'],
      ['Conciliación', 'Cédula fiscal = provisión en balanza'],
    ],
  },
  '4.2.2': {
    badge: 'Asesoría Fiscal',
    accent: '#102A26',
    rows: [
      ['Regímenes', 'RESICO vs. Actividad Empresarial PF'],
      ['Inversión', 'Compra de contado vs. Arrendamiento'],
      ['Ética', 'Optimización lícita, cero simulación'],
    ],
  },
  '4.2.3': {
    badge: 'Auditoría Interna',
    accent: '#B7791F',
    rows: [
      ['Segregación', 'Quien paga no concilia ni registra'],
      ['Lista 69-B', 'Revisión preventiva de proveedores EFOS'],
      ['Efectivo', 'Filtro de gastos >$2,000 no deducibles'],
    ],
  },

  // Módulo 5
  '5.1.1': {
    badge: 'Diagnóstico Caja',
    accent: '#0F766E',
    rows: [
      ['Utilidad', 'Devengado (incluye crédito y dep.)'],
      ['Efectivo', 'Dinero real disponible en bancos'],
      ['Alerta', 'Empresa rentable puede quebrar sin caja'],
    ],
  },
  '5.1.2': {
    badge: 'NIF B-2 Indirecto',
    accent: '#102A26',
    formula: 'Saldo Ini. + Flujo Neto = Banco Final',
    rows: [
      ['Punto Partida', 'Utilidad neta + partidas virtuales'],
      ['Capital Trab.', 'Variaciones en CxC, Inventarios, CxP'],
      ['Validación', 'Cuadre exacto contra estado de cuenta'],
    ],
  },
  '5.1.3': {
    badge: 'Matriz (+ / −)',
    accent: '#B7791F',
    rows: [
      ['Sano (+ − −)', 'Opera bien, invierte y liquida deuda'],
      ['Expansión (+ − +)', 'Financia crecimiento con deuda sana'],
      ['Alerta (− + +)', 'Vende activos/endeuda para operar'],
    ],
  },
  '5.2.1': {
    badge: 'Informe Ejecutivo',
    accent: '#0F766E',
    rows: [
      ['Extensión', '1 a 3 páginas limpias y escaneables'],
      ['Bloques', 'Titular · KPIs · Flujo · Impuestos'],
      ['Cierre', '3 decisiones concretas con responsable'],
    ],
  },
  '5.2.2': {
    badge: 'Storytelling Visual',
    accent: '#102A26',
    rows: [
      ['Cascada', 'De ventas a efectivo neto (waterfall)'],
      ['Tendencia', 'Líneas y barras comparativas limpias'],
      ['Regla Oro', 'Máximo 3 colores, cero saturación'],
    ],
  },
  '5.2.3': {
    badge: 'Junta Consultiva',
    accent: '#B7791F',
    rows: [
      ['Apertura', 'Resumen en 2 minutos sin jerga'],
      ['Objeciones', 'Respuestas respaldadas en datos/flujo'],
      ['Acuerdos', 'Minuta con fechas y seguimiento'],
    ],
  },

  // Módulo 6
  '6.1.1': {
    badge: 'Proyecto Integrador',
    accent: '#0F766E',
    rows: [
      ['Operación', 'Empresa real · 30 XML · Bancos · Nómina'],
      ['Cumplimiento', 'ISR/IVA · Anexo 24 · Conciliación'],
      ['Dirección', 'Flujo NIF B-2 · KPIs · Pitch final'],
    ],
  },
  '6.1.2': {
    badge: 'Casos Reales',
    accent: '#102A26',
    rows: [
      ['Diagnóstico', 'Cuellos de botella en despacho manual'],
      ['Solución', 'Automatización nube + control XML'],
      ['Negocio', 'Honorarios por asesoría y valor'],
    ],
  },
  '6.2.1': {
    badge: 'IA Ética Contable',
    accent: '#B7791F',
    rows: [
      ['Usos Clave', 'Fórmulas Excel · Resúmenes · Borradores'],
      ['Privacidad', 'Cero RFC reales, claves ni e.firma'],
      ['Control', 'Revisión humana obligatoria al cierre'],
    ],
  },
  '6.2.2': {
    badge: 'Forense & Blockchain',
    accent: '#0F766E',
    rows: [
      ['Forense', 'Duplicados, montos redondos y Benford'],
      ['Blockchain', 'Trazabilidad inmutable de registros'],
      ['Futuro', 'Auditoría continua en tiempo real'],
    ],
  },
  '6.2.3': {
    badge: 'Liderazgo & Cierre',
    accent: '#102A26',
    rows: [
      ['Comunicación', 'Traducir cifras a lenguaje directivo'],
      ['Equipo', 'Delegación ordenada en cierres SAT'],
      ['Defensa', 'Presentación final 15 de julio 2027'],
    ],
  },
};

export const AsistenteContableTopicVisual: React.FC<PlateProps> = ({ subtopicCode, title }) => {
  const meta = PLATES[subtopicCode] ?? {
    badge: 'Referencia Visual',
    accent: '#0F766E',
    rows: [
      ['Tema', title],
      ['Enfoque', 'Práctica aplicada en software contable'],
      ['Evidencia', 'Cédula o reporte digital verificable'],
    ],
  };

  return (
    <div className="rounded-xl border border-[#D8E0DC] bg-[#F7F6F2] overflow-hidden">
      <div
        className="flex items-center justify-between px-3.5 py-2 text-white"
        style={{ backgroundColor: meta.accent }}
      >
        <span className="font-mono text-[10.5px] font-bold tracking-wider uppercase">
          Lámina {subtopicCode}
        </span>
        <span className="text-[10.5px] font-semibold opacity-95">{meta.badge}</span>
      </div>
      <div className="p-3.5 space-y-2">
        {meta.formula && (
          <div className="rounded-lg bg-white border border-[#D8E0DC] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#102A26] text-center">
            {meta.formula}
          </div>
        )}
        <div className="space-y-1.5">
          {meta.rows.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[106px_1fr] gap-2 items-baseline text-[11.5px] leading-snug"
            >
              <span className="font-bold text-[#102A26]">{label}</span>
              <span className="text-[#465A56]">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
