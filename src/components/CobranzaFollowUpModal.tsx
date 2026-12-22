import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Handshake,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { StudentDebtRecord, formatMxn } from '../utils/cobranzaParser';
import {
  CHANNEL_LABELS,
  CobranzaCashier,
  CobranzaContact,
  CobranzaPlan,
  ContactChannel,
  ContactOutcome,
  DEFAULT_KEEP_CURRENT_CONDITION,
  OUTCOME_LABELS,
  PLAN_STATUS_META,
  buildInstallmentSchedule,
  buildPaymentPlanWhatsappMessage,
  buildStudentKey,
  createCobranzaContact,
  createCobranzaPlan,
  deleteCobranzaContact,
  formatShortDateEs,
  updateCobranzaPlan,
} from '../utils/cobranzaFirebaseService';
import { exportConvenioPdf } from '../utils/cobranzaExport';

function normalizeWaPhone(raw: string): string {
  const d = String(raw || '').replace(/\D/g, '');
  if (d.length === 10) return `52${d}`;
  return d;
}

interface CobranzaFollowUpModalProps {
  student: StudentDebtRecord | null;
  initialTab?: 'contacto' | 'plan';
  onClose: () => void;
  cashiers: CobranzaCashier[];
  activeCashierId: string;
  activeCashierName: string;
  contacts: CobranzaContact[];
  plans: CobranzaPlan[];
  activeSnapshotId: string;
  isAdmin: boolean;
  onContactCreated: (contact: CobranzaContact) => void;
  onContactDeleted: (contactId: string) => void;
  onPlanSaved: (plan: CobranzaPlan) => void;
}

export const CobranzaFollowUpModal: React.FC<CobranzaFollowUpModalProps> = ({
  student,
  initialTab = 'contacto',
  onClose,
  cashiers,
  activeCashierId,
  activeCashierName,
  contacts,
  plans,
  activeSnapshotId,
  isAdmin,
  onContactCreated,
  onContactDeleted,
  onPlanSaved,
}) => {
  const [tab, setTab] = useState<'contacto' | 'plan'>(initialTab);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  // Contact form state
  const today = new Date().toISOString().slice(0, 10);
  const [selectedCashierId, setSelectedCashierId] = useState(activeCashierId);
  const [contactDate, setContactDate] = useState(today);
  const [channel, setChannel] = useState<ContactChannel>('whatsapp');
  const [outcome, setOutcome] = useState<ContactOutcome>('invitado');
  const [promiseDate, setPromiseDate] = useState('');
  const [notes, setNotes] = useState('');
  const [templateKind, setTemplateKind] = useState<'invitacion' | 'plan50'>('invitacion');

  // Plan calculator state
  const [originalDebt, setOriginalDebt] = useState<number>(student?.balance || 0);
  const [downPct, setDownPct] = useState<number>(50);
  const [customDownAmt, setCustomDownAmt] = useState<string>('');
  const [weeksCount, setWeeksCount] = useState<number>(8);
  const [startDate, setStartDate] = useState<string>(today);
  const [keepCurrentCondition, setKeepCurrentCondition] = useState<boolean>(true);
  const [conditionText, setConditionText] = useState<string>(DEFAULT_KEEP_CURRENT_CONDITION);
  const [agreementNotes, setAgreementNotes] = useState<string>('');
  const [markDownPaid, setMarkDownPaid] = useState<boolean>(false);

  const studentKey = student ? buildStudentKey(student.id, student.student) : '';
  const studentContacts = useMemo(
    () =>
      contacts
        .filter((c) => c.studentKey === studentKey)
        .sort((a, b) => b.contactDate.localeCompare(a.contactDate) || b.createdAt.localeCompare(a.createdAt)),
    [contacts, studentKey]
  );
  const studentPlans = useMemo(
    () =>
      plans
        .filter((p) => p.studentKey === studentKey)
        .sort((a, b) => b.startDate.localeCompare(a.startDate) || b.createdAt.localeCompare(a.createdAt)),
    [plans, studentKey]
  );

  const activeCashier = useMemo(() => {
    const found = cashiers.find((c) => c.id === selectedCashierId);
    return found
      ? { id: found.id, name: found.name }
      : { id: activeCashierId, name: activeCashierName || 'Personal de caja' };
  }, [cashiers, selectedCashierId, activeCashierId, activeCashierName]);

  const effectiveDownAmt = useMemo(() => {
    if (customDownAmt.trim() !== '') {
      const parsed = Number(customDownAmt);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return Math.min(originalDebt, Math.round(parsed * 100) / 100);
      }
    }
    return Math.round(((originalDebt * downPct) / 100) * 100) / 100;
  }, [originalDebt, downPct, customDownAmt]);

  const previewSchedule = useMemo(
    () => buildInstallmentSchedule(Math.max(1, originalDebt), effectiveDownAmt, weeksCount, startDate),
    [originalDebt, effectiveDownAmt, weeksCount, startDate]
  );

  if (!student) return null;

  const waPhone = normalizeWaPhone(student.phone);
  const invitacionMsg = `Hola, buen día. Le escribimos de caja / control escolar respecto al estado de cuenta de ${student.student} (grupo ${student.group}). Actualmente presenta ${
    student.weeksOverdue <= 0
      ? 'un saldo pendiente'
      : student.weeksOverdue === 1
      ? '1 semana de atraso'
      : `${student.weeksOverdue} semanas de atraso`
  } por ${formatMxn(student.balance)}. Le invitamos cordialmente a pasar a realizar su pago o comunicarse con nosotros para acordar una opción de apoyo. Gracias.`;

  const plan50Msg = `Hola, buen día. Respecto al adeudo de ${student.student} (${student.group}) por ${formatMxn(student.balance)}, si no le es posible liquidarlo en un solo pago, podemos apoyarle con un plan de pagos: cubrir la mitad (${formatMxn(student.balance / 2)}) y el resto diferirlo en pagos semanales de aprox. ${formatMxn(student.balance / 2 / 8)} durante los próximos 2 meses, siempre y cuando se mantenga al corriente en sus colegiaturas vigentes. ¿Le gustaría que lo registremos?`;

  const selectedMessage = templateKind === 'invitacion' ? invitacionMsg : plan50Msg;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((c) => (c === key ? '' : c)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setOkMsg('');
    if (!notes.trim()) {
      setErrorMsg('Escribe qué se le dijo al deudor o qué respondió.');
      return;
    }
    setSaving(true);
    try {
      const created = await createCobranzaContact({
        studentKey,
        studentId: student.id,
        studentName: student.student,
        group: student.group,
        phone: student.phone,
        balanceAtContact: student.balance,
        weeksAtContact: student.weeksOverdue,
        contactDate,
        channel,
        outcome,
        promiseDate,
        notes: notes.trim(),
        messageSent: channel === 'whatsapp' ? selectedMessage : '',
        cashierId: activeCashier.id,
        cashierName: activeCashier.name,
        snapshotId: activeSnapshotId,
      });
      onContactCreated(created);
      setNotes('');
      setPromiseDate('');
      setOkMsg('Seguimiento guardado correctamente.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar el seguimiento.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setOkMsg('');
    if (originalDebt <= 0) {
      setErrorMsg('La deuda total debe ser mayor a $0.');
      return;
    }
    setSaving(true);
    try {
      const created = await createCobranzaPlan({
        studentKey,
        studentId: student.id,
        studentName: student.student,
        group: student.group,
        semester: student.semester,
        schedule: student.schedule,
        phone: student.phone,
        originalDebt,
        downPaymentAmount: effectiveDownAmt,
        weeksCount,
        startDate,
        keepCurrentCondition,
        conditionText: conditionText.trim() || DEFAULT_KEEP_CURRENT_CONDITION,
        agreementNotes: agreementNotes.trim(),
        cashierId: activeCashier.id,
        cashierName: activeCashier.name,
        markDownPaymentPaid: markDownPaid,
      });
      onPlanSaved(created);
      setAgreementNotes('');
      setOkMsg('Plan de pagos registrado y listo para imprimir o enviar por WhatsApp.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo crear el plan de pagos.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleInstallment = async (plan: CobranzaPlan, instNumber: number) => {
    setErrorMsg('');
    setSaving(true);
    try {
      const nextInst = plan.installments.map((inst) => {
        if (inst.number !== instNumber) return inst;
        const nextPaid = !inst.paid;
        return {
          ...inst,
          paid: nextPaid,
          paidDate: nextPaid ? new Date().toISOString().slice(0, 10) : '',
          paidByCashier: nextPaid ? activeCashier.name : '',
        };
      });
      const updated = await updateCobranzaPlan(plan, {
        installments: nextInst,
        cashierId: activeCashier.id,
        cashierName: activeCashier.name,
      });
      onPlanSaved(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo actualizar el pago.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    try {
      await deleteCobranzaContact(id);
      onContactDeleted(id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el registro.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-[#0F1F2E]/55 backdrop-blur-xs">
      <div className="w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#0F1F2E] text-white flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#99F6E4]">
              Seguimiento de deudor · {student.group} · {student.semester}
            </p>
            <h2 className="text-base sm:text-lg font-bold truncate mt-0.5">{student.student}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 tabular-nums">
              {student.id && <span>Matrícula: {student.id}</span>}
              <span>Saldo: <strong className="text-amber-300">{formatMxn(student.balance)}</strong></span>
              <span>Atraso: {student.weeksOverdue} sem</span>
              {student.phone && <span>Tel: {student.phone}</span>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white cursor-pointer shrink-0"
            aria-label="Cerrar seguimiento"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active cashier selector + Tabs */}
        <div className="px-5 py-2.5 bg-[#F8FAFA] border-b border-[#DCE3E5] flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setTab('contacto');
                setOkMsg('');
                setErrorMsg('');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'contacto'
                  ? 'bg-[#0F1F2E] text-white'
                  : 'text-[#3C505A] hover:bg-[#EBF0F1]'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Llamadas / WhatsApp ({studentContacts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('plan');
                setOkMsg('');
                setErrorMsg('');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'plan'
                  ? 'bg-[#0F1F2E] text-white'
                  : 'text-[#3C505A] hover:bg-[#EBF0F1]'
              }`}
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Plan de pagos ({studentPlans.length})</span>
            </button>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#4C6069]">
            <span className="font-semibold">Cajera:</span>
            {cashiers.length > 0 ? (
              <select
                value={selectedCashierId}
                onChange={(e) => setSelectedCashierId(e.target.value)}
                className="rounded-md border border-[#CBD6D8] bg-white px-2 py-1 text-xs text-[#0F1F2E]"
              >
                <option value="">{activeCashierName || 'Personal de caja'}</option>
                {cashiers
                  .filter((c) => c.active || c.id === selectedCashierId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            ) : (
              <span className="font-medium text-[#0F1F2E]">{activeCashierName || 'Personal de caja'}</span>
            )}
          </label>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMsg && (
            <div className="rounded-lg border border-[#F1B6B6] bg-[#FEEEEE] px-3 py-2 text-xs text-[#991B1B]">
              {errorMsg}
            </div>
          )}
          {okMsg && (
            <div className="rounded-lg border border-[#A7D8CE] bg-[#E9F5F2] px-3 py-2 text-xs text-[#0F766E] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{okMsg}</span>
            </div>
          )}

          {tab === 'contacto' ? (
            <>
              {/* Quick WhatsApp Invitation Builder */}
              <div className="rounded-xl border border-[#A7D8CE] bg-[#F2FAF8] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#0F766E] flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    <span>Mensaje listo para enviar</span>
                  </p>
                  <div className="inline-flex rounded-lg border border-[#A7D8CE] bg-white p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setTemplateKind('invitacion')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        templateKind === 'invitacion'
                          ? 'bg-[#0F766E] text-white'
                          : 'text-[#0F766E]'
                      }`}
                    >
                      Invitación a pagar
                    </button>
                    <button
                      type="button"
                      onClick={() => setTemplateKind('plan50')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        templateKind === 'plan50'
                          ? 'bg-[#0F766E] text-white'
                          : 'text-[#0F766E]'
                      }`}
                    >
                      Propuesta 50% + semanas
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#0F1F2E] bg-white rounded-lg border border-[#D8ECE7] p-3 leading-relaxed whitespace-pre-line">
                  {selectedMessage}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('wa_tpl', selectedMessage)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-xs font-semibold text-[#0F1F2E] cursor-pointer"
                  >
                    {copiedKey === 'wa_tpl' ? (
                      <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedKey === 'wa_tpl' ? 'Copiado' : 'Copiar mensaje'}</span>
                  </button>
                  {waPhone.length >= 10 && (
                    <a
                      href={`https://wa.me/${waPhone}?text=${encodeURIComponent(selectedMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        setChannel('whatsapp');
                        if (!notes) {
                          setNotes(
                            templateKind === 'invitacion'
                              ? 'Se envió invitación por WhatsApp para pasar a pagar.'
                              : 'Se envió propuesta de plan de pagos (50% inicial y resto en pagos semanales) por WhatsApp.'
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Abrir WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Log Contact Form */}
              <form onSubmit={handleSaveContact} className="rounded-xl border border-[#DCE3E5] bg-white p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4C6069]">
                  Registrar llamada, invitación o respuesta
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Fecha de contacto</span>
                    <input
                      type="date"
                      value={contactDate}
                      onChange={(e) => setContactDate(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                      required
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Medio</span>
                    <select
                      value={channel}
                      onChange={(e) => setChannel(e.target.value as ContactChannel)}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                    >
                      {Object.entries(CHANNEL_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Resultado</span>
                    <select
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value as ContactOutcome)}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                    >
                      {Object.entries(OUTCOME_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Fecha promesa (opcional)</span>
                    <input
                      type="date"
                      value={promiseDate}
                      onChange={(e) => setPromiseDate(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                    />
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#3C505A]">
                    ¿Qué se le dijo / qué respondió? *
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Contestó la mamá, comentó que pasa el viernes a cubrir la mitad y el resto en 8 semanas..."
                    className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-xs text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
                    required
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#64748B]">
                    Se registrará a nombre de: <strong>{activeCashier.name}</strong>
                  </span>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{saving ? 'Guardando...' : 'Guardar en bitácora'}</span>
                  </button>
                </div>
              </form>

              {/* Chronological Contact History */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4C6069]">
                  Historial de contactos ({studentContacts.length})
                </h3>
                {studentContacts.length === 0 ? (
                  <p className="text-xs text-[#64748B] rounded-xl border border-dashed border-[#CBD6D8] p-4 text-center">
                    Todavía no se ha registrado ninguna llamada ni mensaje para este alumno.
                  </p>
                ) : (
                  studentContacts.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#DCE3E5] bg-[#FAFCFB] p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#0F1F2E]">
                            {formatShortDateEs(c.contactDate)}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#E9F5F2] text-[#0F766E] text-[10px] font-bold">
                            {CHANNEL_LABELS[c.channel]}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-semibold">
                            {OUTCOME_LABELS[c.outcome]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#526370]">
                            Cajera: <strong>{c.cashierName || '—'}</strong>
                          </span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(c.id)}
                              className="text-[#991B1B] hover:bg-[#FEEEEE] p-1 rounded cursor-pointer"
                              title="Eliminar registro"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#0F1F2E] leading-relaxed">{c.notes}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#64748B]">
                        <span>Saldo ese día: {formatMxn(c.balanceAtContact)}</span>
                        {c.promiseDate && (
                          <span className="text-[#92400E] font-semibold inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Promesa: {formatShortDateEs(c.promiseDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <>
              {/* Payment Plan Calculator */}
              <form onSubmit={handleCreatePlan} className="rounded-xl border border-[#DCE3E5] bg-white p-4 space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                    Crear nuevo plan de pagos / acuerdo
                  </h3>
                  <p className="text-[11px] text-[#526370] mt-0.5">
                    Configura el pago inicial (por defecto la mitad de la deuda) y reparte el resto en semanas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Deuda total ($)</span>
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      value={originalDebt}
                      onChange={(e) => setOriginalDebt(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs font-mono text-[#0F1F2E]"
                      required
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Semanas a diferir</span>
                    <select
                      value={weeksCount}
                      onChange={(e) => setWeeksCount(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                    >
                      {[2, 4, 6, 8, 10, 12, 16, 20, 24].map((w) => (
                        <option key={w} value={w}>
                          {w} semanas ({Math.round((w / 4) * 10) / 10} meses)
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#3C505A]">Fecha de inicio</span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                      required
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#3C505A]">Pago inicial (Enganche)</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {[50, 40, 30, 25, 0].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => {
                          setDownPct(pct);
                          setCustomDownAmt('');
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                          customDownAmt === '' && downPct === pct
                            ? 'bg-[#0F1F2E] text-white border-[#0F1F2E]'
                            : 'bg-white text-[#3C505A] border-[#CBD6D8] hover:border-[#0F766E]'
                        }`}
                      >
                        {pct === 50 ? '50% (Mitad)' : `${pct}%`}
                      </button>
                    ))}
                    <input
                      type="number"
                      min={0}
                      max={originalDebt}
                      step="0.01"
                      placeholder="Otro monto $"
                      value={customDownAmt}
                      onChange={(e) => setCustomDownAmt(e.target.value)}
                      className="w-28 rounded-lg border border-[#CBD6D8] px-2.5 py-1 text-xs font-mono text-[#0F1F2E]"
                    />
                  </div>
                </div>

                {/* Live Calculation Summary */}
                <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-[#F2FAF8] border border-[#A7D8CE] p-3 text-center tabular-nums">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#0F766E]">Enganche</p>
                    <p className="text-sm sm:text-base font-extrabold font-mono text-[#0F1F2E]">
                      {formatMxn(effectiveDownAmt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#0F766E]">Resto diferido</p>
                    <p className="text-sm sm:text-base font-extrabold font-mono text-[#0F1F2E]">
                      {formatMxn(previewSchedule.remainingAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[#0F766E]">Pago semanal ({weeksCount}x)</p>
                    <p className="text-sm sm:text-base font-extrabold font-mono text-[#9F1239]">
                      {formatMxn(previewSchedule.weeklyAmount)}
                    </p>
                  </div>
                </div>

                {effectiveDownAmt > 0 && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#0F1F2E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={markDownPaid}
                      onChange={(e) => setMarkDownPaid(e.target.checked)}
                      className="rounded border-[#CBD6D8] accent-[#0F766E]"
                    />
                    <span>Marcar el pago inicial ({formatMxn(effectiveDownAmt)}) como pagado hoy</span>
                  </label>
                )}

                <div className="rounded-lg border border-[#F2D591] bg-[#FEF8E8] p-3 space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#92400E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepCurrentCondition}
                      onChange={(e) => setKeepCurrentCondition(e.target.checked)}
                      className="rounded border-[#D97706] accent-[#D97706]"
                    />
                    <span>Condición obligatoria: ir al corriente en colegiaturas regulares</span>
                  </label>
                  {keepCurrentCondition && (
                    <input
                      type="text"
                      value={conditionText}
                      onChange={(e) => setConditionText(e.target.value)}
                      className="w-full rounded-md border border-[#F2D591] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                    />
                  )}
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#3C505A]">
                    Acuerdo al que se llegó / observaciones
                  </span>
                  <textarea
                    rows={2}
                    value={agreementNotes}
                    onChange={(e) => setAgreementNotes(e.target.value)}
                    placeholder="Ej. Se acordó con la madre de familia pagar la mitad el lunes y abonar los viernes junto con la colegiatura semanal."
                    className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-xs text-[#0F1F2E]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Handshake className="w-4 h-4" />
                  <span>{saving ? 'Guardando plan...' : 'Registrar plan de pagos / acuerdo'}</span>
                </button>
              </form>

              {/* Existing Plans for Student */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4C6069]">
                  Convenios registrados ({studentPlans.length})
                </h3>
                {studentPlans.length === 0 ? (
                  <p className="text-xs text-[#64748B] rounded-xl border border-dashed border-[#CBD6D8] p-4 text-center">
                    Este alumno aún no tiene planes de pago registrados.
                  </p>
                ) : (
                  studentPlans.map((plan) => {
                    const meta = PLAN_STATUS_META[plan.status];
                    const planMsg = buildPaymentPlanWhatsappMessage(plan);
                    const pctPaid =
                      plan.originalDebt > 0
                        ? Math.min(100, Math.round((plan.paidAmount / plan.originalDebt) * 100))
                        : 0;
                    return (
                      <div
                        key={plan.id}
                        className="rounded-xl border border-[#DCE3E5] bg-[#FAFCFB] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-bold ${meta.bg} ${meta.border} ${meta.text}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs font-mono font-bold text-[#0F1F2E]">
                                Inicio: {formatShortDateEs(plan.startDate)}
                              </span>
                            </div>
                            <p className="text-xs text-[#4C6069] mt-1">
                              Deuda: <strong>{formatMxn(plan.originalDebt)}</strong> · Pagado:{' '}
                              <strong className="text-[#0F766E]">{formatMxn(plan.paidAmount)}</strong> ({pctPaid}%) · Cajera:{' '}
                              <strong>{plan.cashierName || '—'}</strong>
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => exportConvenioPdf(plan)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(`pln_${plan.id}`, planMsg)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CBD6D8] bg-white text-[#0F1F2E] text-[11px] font-semibold cursor-pointer"
                            >
                              {copiedKey === `pln_${plan.id}` ? (
                                <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedKey === `pln_${plan.id}` ? 'Copiado' : 'Copiar'}</span>
                            </button>
                            {waPhone.length >= 10 && (
                              <a
                                href={`https://wa.me/${waPhone}?text=${encodeURIComponent(planMsg)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-[11px] font-semibold"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WA</span>
                              </a>
                            )}
                          </div>
                        </div>

                        {plan.agreementNotes && (
                          <p className="text-xs text-[#0F1F2E] bg-white border border-[#E2E8E9] rounded-lg px-3 py-2">
                            {plan.agreementNotes}
                          </p>
                        )}

                        <div className="divide-y divide-[#E5EAEB] rounded-lg border border-[#DCE3E5] bg-white overflow-hidden">
                          {plan.installments.map((inst) => (
                            <label
                              key={inst.number}
                              className="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-[#F7FAFA] cursor-pointer"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={inst.paid}
                                  disabled={saving}
                                  onChange={() => handleToggleInstallment(plan, inst.number)}
                                  className="rounded border-[#CBD6D8] accent-[#0F766E]"
                                />
                                <span className={inst.paid ? 'line-through text-[#64748B]' : 'font-semibold text-[#0F1F2E]'}>
                                  {inst.label}
                                </span>
                                <span className="text-[11px] text-[#64748B]">
                                  · {formatShortDateEs(inst.dueDate)}
                                </span>
                              </span>
                              <span className="flex items-center gap-2 shrink-0 tabular-nums">
                                {inst.paid && (
                                  <span className="text-[10px] text-[#0F766E] font-semibold">
                                    Pagado {formatShortDateEs(inst.paidDate)}
                                  </span>
                                )}
                                <span className="font-mono font-bold text-[#0F1F2E]">
                                  {formatMxn(inst.amount)}
                                </span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
