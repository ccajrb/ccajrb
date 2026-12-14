import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  X,
  BookOpen,
  FileCheck2,
} from 'lucide-react';
import {
  DEFAULT_ADVISOR_CONTACTS,
  type AdvisorContact,
  type CampusConfig,
  type ModalityItem,
  type PaymentConcept,
  type SpecialtyItem,
} from '../campusConfig';

export type ActiveModalState =
  | { type: 'none' }
  | { type: 'payment'; concept?: string }
  | { type: 'inquiry'; preselectedModality?: string }
  | { type: 'modality'; modality: ModalityItem }
  | { type: 'specialty'; specialty: SpecialtyItem }
  | { type: 'info'; topic: 'plataforma' | 'compromisos' };

interface InteractiveModalsProps {
  campus: CampusConfig;
  modal: ActiveModalState;
  selectedSpecialtyIds: string[];
  paymentConcepts: PaymentConcept[];
  advisors?: AdvisorContact[];
  onToggleSpecialty: (id: string) => void;
  onClose: () => void;
  onSwitchToInquiry: (preselectedModality?: string) => void;
  onSwitchToPayment: () => void;
}

export const InteractiveModals: React.FC<InteractiveModalsProps> = ({
  campus,
  modal,
  selectedSpecialtyIds,
  paymentConcepts,
  advisors = DEFAULT_ADVISOR_CONTACTS,
  onToggleSpecialty,
  onClose,
  onSwitchToInquiry,
  onSwitchToPayment,
}) => {
  const { theme } = campus;

  // Payment form state
  const [paymentConceptId, setPaymentConceptId] = useState(
    paymentConcepts[0]?.id || 'inscripcion'
  );
  const [payerName, setPayerName] = useState('');
  const [studentNamePay, setStudentNamePay] = useState('');
  const [paymentModality, setPaymentModality] = useState('Presencial');
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentFolio, setPaymentFolio] = useState('');

  // Inquiry / Registration form state
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [modalityChoice, setModalityChoice] = useState('Presencial');
  const [inquiryNotes, setInquiryNotes] = useState('');
  const [inquiryError, setInquiryError] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryFolio, setInquiryFolio] = useState('');

  useEffect(() => {
    if (modal.type === 'inquiry' && modal.preselectedModality) {
      setModalityChoice(modal.preselectedModality);
    }
    if (modal.type === 'payment') {
      setPaymentSubmitted(false);
      setPaymentError('');
    }
    if (modal.type === 'inquiry') {
      setInquirySubmitted(false);
      setInquiryError('');
      setInquiryFolio('');
    }
  }, [modal]);

  useEffect(() => {
    if (modal.type === 'none') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal.type, onClose]);

  if (modal.type === 'none') return null;

  const paPricing = campus.prepaAbiertaPricing;
  const allPaymentConcepts: Array<PaymentConcept & { group?: 'abierta' }> = [
    ...paymentConcepts,
    {
      id: 'pa-inscripcion-presencial',
      label: `Prepa Abierta (${campus.label}) · Inscripción Presencial`,
      amount: paPricing.inscripcionPresencial,
      group: 'abierta',
    },
    {
      id: 'pa-inscripcion-linea',
      label: `Prepa Abierta (${campus.label}) · Inscripción En Línea`,
      amount: paPricing.inscripcionEnLinea,
      group: 'abierta',
    },
    {
      id: 'pa-colegiatura-sabatina',
      label: `Prepa Abierta (${campus.label}) · Colegiatura Sabatina`,
      amount: paPricing.colegiaturaSabatina,
      group: 'abierta',
    },
  ];

  const selectedConcept =
    allPaymentConcepts.find((c) => c.id === paymentConceptId) ||
    allPaymentConcepts[0] || {
      id: 'inscripcion',
      label: 'Inscripción Ciclo Escolar',
      amount: 1200,
    };

  const selectedSpecialtiesNames = campus.specialties
    .filter((s) => selectedSpecialtyIds.includes(s.id))
    .map((s) => s.title);

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNamePay.trim() || !payerName.trim()) {
      setPaymentError('Por favor ingresa el nombre completo del alumno y del titular.');
      return;
    }
    setPaymentError('');
    const randomFolio = `${campus.folioPrefix}-${Math.floor(100000 + Math.random() * 900000)}`;
    setPaymentFolio(randomFolio);
    setPaymentSubmitted(true);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!studentName.trim() || cleanedPhone.length < 10) {
      setInquiryError(
        'Ingresa el nombre del aspirante y un número de WhatsApp o teléfono a 10 dígitos.'
      );
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setInquiryError('Ingresa un correo electrónico válido.');
      return;
    }
    setInquiryError('');
    setInquirySubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim(),
          parentName: parentName.trim(),
          phone: cleanedPhone,
          email: email.trim(),
          modality: modalityChoice,
          specialties: selectedSpecialtiesNames,
          notes: inquiryNotes.trim()
            ? `[Plantel ${campus.label}] ${inquiryNotes.trim()}`
            : `Plantel ${campus.label}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInquiryError(data.error || 'No se pudo enviar tu solicitud. Intenta de nuevo.');
        return;
      }
      setInquiryFolio(data?.inquiry?.folio || '');
      setInquirySubmitted(true);
    } catch {
      setInquiryError('Error de conexión al guardar la solicitud. Intenta de nuevo.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  const primaryAdvisor = advisors[0] || DEFAULT_ADVISOR_CONTACTS[0];

  const buildWhatsAppLink = (customMessage: string) => {
    return `https://wa.me/${primaryAdvisor.raw}?text=${encodeURIComponent(
      customMessage
    )}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className={`${theme.primaryBg} text-white px-6 py-4 flex items-center justify-between gap-4`}>
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="inline-flex items-center justify-center rounded-lg bg-white p-1 shrink-0 shadow-xs">
              <img
                src={campus.logo}
                alt={campus.logoAlt}
                referrerPolicy="no-referrer"
                className="w-9 h-10 object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold truncate">
                {campus.name}
                {campus.institute ? ` · ${campus.institute}` : ''}
              </p>
              <h3 className="text-base sm:text-lg font-bold leading-snug">
                {modal.type === 'payment' && 'Pago en línea · Mercado Pago'}
                {modal.type === 'inquiry' && 'Registro y Solicitud de Información'}
                {modal.type === 'modality' && `Modalidad: ${modal.modality.title}`}
                {modal.type === 'specialty' && `Especialidad: ${modal.specialty.title}`}
                {modal.type === 'info' &&
                  (modal.topic === 'plataforma'
                    ? 'Plataforma Educativa (Clases 24/7)'
                    : 'Compromisos con Padres y Alumnos')}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {/* 1. PAYMENT MODAL */}
          {modal.type === 'payment' && (
            <>
              {!paymentSubmitted ? (
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Genera tu ficha de pago segura para continuar con tu inscripción o colegiatura en {campus.name} a través de Mercado Pago o confirmación directa por WhatsApp.
                  </p>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Concepto a pagar
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {allPaymentConcepts.map((c) => {
                        const active = c.id === selectedConcept.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setPaymentConceptId(c.id)}
                            className={`flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                              active
                                ? `${theme.primaryBorder} ${theme.tintBg} font-semibold ${theme.primaryText}`
                                : 'border-slate-200 hover:border-slate-300 text-slate-700'
                            }`}
                          >
                            <span className="min-w-0">
                              {c.group === 'abierta' && (
                                <span className="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase align-middle">
                                  Abierta
                                </span>
                              )}
                              {c.label}
                            </span>
                            <span className="font-mono tabular-nums font-bold shrink-0">
                              ${c.amount.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="pay-student"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Nombre del alumno(a) *
                      </label>
                      <input
                        id="pay-student"
                        type="text"
                        value={studentNamePay}
                        onChange={(e) => setStudentNamePay(e.target.value)}
                        placeholder="Ej. Sofía Hernández"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="pay-parent"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Nombre del padre/tutor *
                      </label>
                      <input
                        id="pay-parent"
                        type="text"
                        value={payerName}
                        onChange={(e) => setPayerName(e.target.value)}
                        placeholder="Ej. María López"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pay-modality"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Modalidad de estudio
                    </label>
                    <select
                      id="pay-modality"
                      value={paymentModality}
                      onChange={(e) => setPaymentModality(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-slate-600 focus:outline-none"
                    >
                      <option value="Presencial">Presencial (Plan de dos años)</option>
                      <option value="En línea">En línea (Plan de dos años)</option>
                      <option value="Preparatoria Abierta · Sabatina Presencial">
                        Preparatoria Abierta · Sabatina Presencial
                      </option>
                      <option value="Preparatoria Abierta · En línea">
                        Preparatoria Abierta · En línea
                      </option>
                    </select>
                  </div>

                  {paymentError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {paymentError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Continuar con Mercado Pago</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchToInquiry()}
                      className="px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Mejor solicitar informes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-4 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className={`text-lg font-bold ${theme.primaryText}`}>
                      Referencia de pago generada
                    </h4>
                    <p className="mt-1 text-sm text-slate-600">
                      Folio:{' '}
                      <span className={`font-mono font-bold ${theme.primaryText} tabular-nums`}>
                        {paymentFolio}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-left text-xs sm:text-sm space-y-1.5">
                    <p>
                      <span className="text-slate-500">Plantel:</span>{' '}
                      <span className="font-semibold text-slate-900">{campus.label}</span>
                    </p>
                    <p>
                      <span className="text-slate-500">Concepto:</span>{' '}
                      <span className="font-semibold text-slate-900">
                        {selectedConcept.label}
                      </span>
                    </p>
                    <p>
                      <span className="text-slate-500">Importe:</span>{' '}
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        ${selectedConcept.amount.toLocaleString('es-MX')} MXN
                      </span>
                    </p>
                    <p>
                      <span className="text-slate-500">Alumno(a):</span>{' '}
                      <span className="font-semibold text-slate-900">{studentNamePay}</span>
                    </p>
                    <p>
                      <span className="text-slate-500">Modalidad:</span>{' '}
                      <span className="font-semibold text-slate-900">{paymentModality}</span>
                    </p>
                  </div>
                  <p className="text-xs text-slate-500">
                    Envía tu folio por WhatsApp para recibir el enlace directo de pago de Mercado Pago y validar tu inscripción al instante.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <a
                      href={buildWhatsAppLink(
                        `Hola ${campus.shortName}, generé el folio de pago ${paymentFolio} (${selectedConcept.label} - $${selectedConcept.amount} MXN) para ${studentNamePay} en modalidad ${paymentModality} (Plantel ${campus.label}). ¿Me comparten el enlace de Mercado Pago?`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Enviar folio por WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 2. INQUIRY / REGISTRATION MODAL */}
          {modal.type === 'inquiry' && (
            <>
              {!inquirySubmitted ? (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Completa tus datos para recibir el plan de estudios, horarios y proceso de ingreso sin examen de admisión en {campus.name}.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="inq-student"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Nombre del aspirante *
                      </label>
                      <input
                        id="inq-student"
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Nombre completo"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inq-parent"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Madre, padre o tutor
                      </label>
                      <input
                        id="inq-parent"
                        type="text"
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        placeholder="Opcional"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="inq-phone"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        WhatsApp / Teléfono (10 dígitos) *
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="844-000-0000"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:border-slate-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inq-email"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Correo electrónico
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-modality"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Modalidad de interés
                    </label>
                    <select
                      id="inq-modality"
                      value={modalityChoice}
                      onChange={(e) => setModalityChoice(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-slate-600 focus:outline-none"
                    >
                      <option value="Presencial">Presencial (Plantel Centro)</option>
                      <option value="En línea">En línea (Plataforma 24/7)</option>
                      <option value="Plan de dos años">Plan de dos años (Asesoría general)</option>
                      <option value="Preparatoria Abierta - Sabatina Presencial">
                        Preparatoria Abierta · Sabatina Presencial
                      </option>
                      <option value="Preparatoria Abierta - En línea">
                        Preparatoria Abierta · En línea
                      </option>
                    </select>
                  </div>

                  {selectedSpecialtiesNames.length > 0 && (
                    <div className={`rounded-xl ${theme.tintBg} border ${theme.tintBorder} p-3`}>
                      <p className={`text-xs font-semibold ${theme.primaryText}`}>
                        Especialidades elegidas ({selectedSpecialtiesNames.length}/4):
                      </p>
                      <p className="mt-1 text-xs text-slate-700">
                        {selectedSpecialtiesNames.join(' · ')}
                      </p>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="inq-notes"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Dudas o comentarios adicionales
                    </label>
                    <textarea
                      id="inq-notes"
                      rows={2}
                      value={inquiryNotes}
                      onChange={(e) => setInquiryNotes(e.target.value)}
                      placeholder="Ej. Horarios disponibles, requisitos de inscripción..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  {inquiryError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {inquiryError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={inquirySubmitting}
                      className={`flex-1 px-5 py-3 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer disabled:opacity-50`}
                    >
                      {inquirySubmitting
                        ? 'Enviando solicitud...'
                        : 'Enviar solicitud de registro'}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-4 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className={`text-lg font-bold ${theme.primaryText}`}>
                      ¡Solicitud enviada a Control Escolar!
                    </h4>
                    {inquiryFolio && (
                      <p className={`mt-1 text-xs font-mono font-bold ${theme.secondaryText} tabular-nums`}>
                        Folio de seguimiento: {inquiryFolio}
                      </p>
                    )}
                    <p className="mt-1.5 text-sm text-slate-600">
                      Tus datos quedaron guardados en el panel de <strong>Administración</strong> para que nuestros asesores se comuniquen al{' '}
                      <span className="font-mono font-semibold tabular-nums">{phone}</span>.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <a
                      href={buildWhatsAppLink(
                        `Hola ${campus.shortName}, acabo de enviar mi solicitud${inquiryFolio ? ` (${inquiryFolio})` : ''} para ${studentName} (${modalityChoice}) en Plantel ${campus.label}.${
                          selectedSpecialtiesNames.length
                            ? ` Especialidades de interés: ${selectedSpecialtiesNames.join(', ')}.`
                            : ''
                        } Mi teléfono es ${phone}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Abrir WhatsApp ({primaryAdvisor.display})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Listo
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 3. MODALITY DETAIL MODAL */}
          {modal.type === 'modality' && (
            <div className="space-y-4">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={modal.modality.image}
                  alt={modal.modality.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-700">
                  {modal.modality.schedule}
                </p>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {modal.modality.description}
                </p>
              </div>
              <ul className="space-y-2 pt-2 border-t border-slate-100">
                {modal.modality.details.map((d) => (
                  <li key={d} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <ShieldCheck className={`w-4 h-4 ${theme.secondaryText} shrink-0 mt-0.5`} />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => onSwitchToInquiry(modal.modality.title)}
                  className={`flex-1 px-5 py-2.5 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg cursor-pointer`}
                >
                  Inscribirme en {modal.modality.title}
                </button>
                <button
                  type="button"
                  onClick={onSwitchToPayment}
                  className={`px-5 py-2.5 text-sm font-semibold ${theme.primaryText} bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer`}
                >
                  Pagar en línea
                </button>
              </div>
            </div>
          )}

          {/* 4. SPECIALTY DETAIL MODAL */}
          {modal.type === 'specialty' && (
            <div className="space-y-4">
              <div className="aspect-[16/8.5] w-full overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={modal.specialty.image}
                  alt={modal.specialty.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {modal.specialty.description}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${theme.primaryText} mb-2`}>
                    Lo que aprenderás
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {modal.specialty.skills.map((skill) => (
                      <li key={skill}>· {skill}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${theme.primaryText} mb-2`}>
                    Campo laboral
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {modal.specialty.workFields.map((field) => (
                      <li key={field}>· {field}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="pt-3 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => onToggleSpecialty(modal.specialty.id)}
                  className={`flex-1 px-5 py-2.5 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg cursor-pointer`}
                >
                  {selectedSpecialtyIds.includes(modal.specialty.id)
                    ? 'Quitar de mi selección'
                    : 'Agregar a mi ruta de 4 especialidades'}
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchToInquiry()}
                  className={`px-5 py-2.5 text-sm font-semibold text-white ${theme.primaryBg} ${theme.primaryHoverBg} rounded-lg cursor-pointer`}
                >
                  Solicitar información
                </button>
              </div>
            </div>
          )}

          {/* 5. INSTITUTIONAL INFO MODAL (Plataforma / Compromisos) */}
          {modal.type === 'info' && (
            <div className="space-y-4">
              {modal.topic === 'plataforma' ? (
                <>
                  <div className={`flex items-start gap-3 p-4 rounded-xl ${theme.tintBg} border ${theme.tintBorder}`}>
                    <BookOpen className={`w-5 h-5 ${theme.secondaryText} shrink-0 mt-0.5`} />
                    <div className="text-sm text-slate-700 leading-relaxed">
                      Las maestras y los maestros publican diariamente las clases, apuntes y actividades en nuestra plataforma digital para que los estudiantes puedan repasar en cualquier horario.
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-700">
                    <li>· Disponible 24/7 desde computadora, tableta o teléfono celular.</li>
                    <li>· Ideal tanto para alumnos en modalidad presencial como en línea.</li>
                    <li>· Permite a madres y padres supervisar el avance académico diario.</li>
                  </ul>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
                    <FileCheck2 className={`w-5 h-5 ${theme.primaryText} shrink-0 mt-0.5`} />
                    <div className="text-sm text-slate-700 leading-relaxed">
                      Nuestro modelo educativo en {campus.name} combina rigor académico SEP Coahuila con seguimiento cercano para tranquilidad de toda la familia.
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-700">
                    <li>· Notificación en tiempo real de entradas y salidas mediante aplicación.</li>
                    <li>· Personal docente 90% femenino altamente calificado.</li>
                    <li>· Curso de nivelación obligatorio durante las primeras tres semanas de agosto, sin examen de admisión.</li>
                    <li>· Entrega de certificado de preparatoria y cuatro especialidades técnicas al egresar en dos años.</li>
                  </ul>
                </>
              )}
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onSwitchToInquiry()}
                  className={`px-5 py-2.5 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg cursor-pointer`}
                >
                  Solicitar información
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
