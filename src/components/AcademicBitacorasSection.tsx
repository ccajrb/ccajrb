import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertTriangle,
  BookCheck,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FileSpreadsheet,
  GitCompare,
  ImagePlus,
  Images,
  Loader2,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CampusId } from '../campusConfig';
import { ModuleStepGuide } from './ModuleStepGuide';
import {
  compressDataUrlForStorage,
  extractTextFromCameraImage,
} from '../utils/academicDocExtractor';
import {
  createAcademicBitacora,
  deleteAcademicBitacora,
  deleteAcademicBitacoraPhoto,
  evaluateBitacoraConcordance,
  getBitacoraConcordanceMeta,
  getBitacoraReviewMeta,
  listAcademicBitacoraPhotos,
  reviewAcademicBitacora,
  saveAcademicBitacoraPhoto,
  updateAcademicBitacora,
  type AcademicAssignment,
  type AcademicBitacora,
  type AcademicBitacoraPhoto,
  type AcademicClass,
  type AcademicProgram,
  type BitacoraReviewStatus,
} from '../utils/academicService';

interface AcademicBitacorasSectionProps {
  isAdmin: boolean;
  currentUid: string;
  defaultCampusId: CampusId;
  assignments: AcademicAssignment[];
  programs: AcademicProgram[];
  classes: AcademicClass[];
  bitacoras: AcademicBitacora[];
  onRefresh: () => Promise<void>;
  showToast: (type: 'success' | 'error' | 'info', text: string) => void;
  renderWaAlertTrigger?: (params: {
    message: string;
    title: string;
    label: string;
    className: string;
    iconClassName?: string;
    tooltip?: string;
  }) => React.ReactNode;
}

function todayYmd(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDateEs(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd || '-';
  const [y, m, d] = ymd.split('-');
  const months = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
  ];
  return `${Number(d)} ${months[Number(m) - 1] || m} ${y}`;
}

function campusLabel(campus: string): string {
  return campus === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo';
}

export const AcademicBitacorasSection: React.FC<AcademicBitacorasSectionProps> = ({
  isAdmin,
  currentUid,
  defaultCampusId,
  assignments,
  programs,
  classes,
  bitacoras,
  onRefresh,
  showToast,
  renderWaAlertTrigger,
}) => {
  const pickDefaultAssignmentId = useCallback(() => {
    const forCampus = assignments.find((a) => a.campus === defaultCampusId);
    return forCampus?.id || assignments[0]?.id || '';
  }, [assignments, defaultCampusId]);

  // Form state
  const [showForm, setShowForm] = useState(!isAdmin);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [assignmentId, setAssignmentId] = useState(() => pickDefaultAssignmentId());
  const [classId, setClassId] = useState('');
  const [entryDate, setEntryDate] = useState(todayYmd());
  const [classTime, setClassTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(50);
  const [topicsDeveloped, setTopicsDeveloped] = useState('');
  const [activitiesDone, setActivitiesDone] = useState('');
  const [observations, setObservations] = useState('');
  const [progressPct, setProgressPct] = useState(10);
  const [evidenceNote, setEvidenceNote] = useState('');
  const [saving, setSaving] = useState(false);

  // Photo upload & OCR state
  const camInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [pendingPhotos, setPendingPhotos] = useState<
    Array<{ id: string; dataUrl: string; name: string }>
  >([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoPct, setPhotoPct] = useState(0);

  // Cached saved photos by bitacoraId (lazy-loaded on demand to minimize Firestore reads)
  const [photosByBitacora, setPhotosByBitacora] = useState<Record<string, AcademicBitacoraPhoto[]>>({});
  const [loadingPhotosId, setLoadingPhotosId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    bitacoraId?: string;
    photoId?: string;
    dataUrl: string;
    fileName: string;
    subtitle?: string;
    canDelete?: boolean;
  } | null>(null);

  // Filters
  const [filterCampus, setFilterCampus] = useState('todos');
  const [filterTeacher, setFilterTeacher] = useState('todos');
  const [filterSubject, setFilterSubject] = useState('todos');
  const [filterConcordance, setFilterConcordance] = useState('todos');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Comparison & review UI state
  const [selectedCompareId, setSelectedCompareId] = useState<string | null>(null);
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { status: BitacoraReviewStatus; comment: string }>
  >({});
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);
  const [recheckingAll, setRecheckingAll] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AcademicBitacora | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Keep default assignment synced when switching campus (Saltillo <-> Ramos Arizpe) if not editing
  useEffect(() => {
    if (!editingId) {
      const next = pickDefaultAssignmentId();
      if (next) setAssignmentId(next);
    }
  }, [defaultCampusId, editingId, pickDefaultAssignmentId]);

  const activeAssignmentId = assignmentId || pickDefaultAssignmentId();
  const selectedAssignment = useMemo(
    () => assignments.find((a) => a.id === activeAssignmentId) || null,
    [assignments, activeAssignmentId]
  );

  const classesForAssignment = useMemo(
    () => classes.filter((c) => c.assignmentId === activeAssignmentId),
    [classes, activeAssignmentId]
  );

  const livePreview = useMemo(() => {
    if (!selectedAssignment || topicsDeveloped.trim().length < 3) return null;
    return evaluateBitacoraConcordance({
      assignmentId: selectedAssignment.id,
      programId: selectedAssignment.programId,
      entryDate,
      topicsDeveloped,
      activitiesDone,
      explicitClassId: classId || undefined,
      classes,
      programs,
    });
  }, [selectedAssignment, topicsDeveloped, activitiesDone, entryDate, classId, classes, programs]);

  const teacherOptions = useMemo(() => {
    const names = Array.from(new Set(bitacoras.map((b) => b.teacherName).filter(Boolean)));
    return names.sort((a, b) => a.localeCompare(b));
  }, [bitacoras]);

  const subjectOptions = useMemo(() => {
    const list = Array.from(new Set(bitacoras.map((b) => b.subject).filter(Boolean)));
    return list.sort((a, b) => a.localeCompare(b));
  }, [bitacoras]);

  const filteredBitacoras = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bitacoras.filter((b) => {
      if (filterCampus !== 'todos' && b.campus !== filterCampus) return false;
      if (filterTeacher !== 'todos' && b.teacherName !== filterTeacher) return false;
      if (filterSubject !== 'todos' && b.subject !== filterSubject) return false;
      if (filterConcordance !== 'todos' && b.concordanceStatus !== filterConcordance) return false;
      if (filterDateFrom && b.entryDate < filterDateFrom) return false;
      if (filterDateTo && b.entryDate > filterDateTo) return false;
      if (q) {
        const hay = `${b.teacherName} ${b.subject} ${b.groupName} ${b.topicsDeveloped} ${b.activitiesDone} ${b.observations}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    bitacoras,
    filterCampus,
    filterTeacher,
    filterSubject,
    filterConcordance,
    filterDateFrom,
    filterDateTo,
    searchQuery,
  ]);

  const kpis = useMemo(() => {
    const total = filteredBitacoras.length;
    const concuerda = filteredBitacoras.filter((b) => b.concordanceStatus === 'concuerda').length;
    const parcial = filteredBitacoras.filter((b) => b.concordanceStatus === 'parcial').length;
    const noConcuerda = filteredBitacoras.filter((b) => b.concordanceStatus === 'no_concuerda').length;
    const sinClase = filteredBitacoras.filter((b) => b.concordanceStatus === 'sin_clase').length;
    const avgProgress =
      total > 0
        ? Math.round(filteredBitacoras.reduce((acc, b) => acc + b.progressPct, 0) / total)
        : 0;
    return { total, concuerda, parcial, noConcuerda, sinClase, avgProgress };
  }, [filteredBitacoras]);

  const loadPhotosForBitacora = useCallback(
    async (bitacoraId: string, force = false): Promise<AcademicBitacoraPhoto[]> => {
      if (!force && photosByBitacora[bitacoraId]) {
        return photosByBitacora[bitacoraId];
      }
      setLoadingPhotosId(bitacoraId);
      try {
        const list = await listAcademicBitacoraPhotos(bitacoraId, isAdmin, currentUid);
        setPhotosByBitacora((prev) => ({ ...prev, [bitacoraId]: list }));
        return list;
      } catch (err) {
        console.error(err);
        showToast('error', 'No se pudieron cargar las fotografías de esta bitácora.');
        return [];
      } finally {
        setLoadingPhotosId(null);
      }
    },
    [photosByBitacora, isAdmin, currentUid, showToast]
  );

  const resetForm = () => {
    setEditingId(null);
    setClassId('');
    setEntryDate(todayYmd());
    setClassTime('');
    setDurationMinutes(50);
    setTopicsDeveloped('');
    setActivitiesDone('');
    setObservations('');
    setProgressPct(10);
    setEvidenceNote('');
    setPendingPhotos([]);
  };

  const handleEdit = (b: AcademicBitacora) => {
    setEditingId(b.id);
    setAssignmentId(b.assignmentId);
    setClassId(b.classId);
    setEntryDate(b.entryDate);
    setClassTime(b.classTime);
    setDurationMinutes(b.durationMinutes);
    setTopicsDeveloped(b.topicsDeveloped);
    setActivitiesDone(b.activitiesDone);
    setObservations(b.observations);
    setProgressPct(b.progressPct);
    setEvidenceNote(b.evidenceNote);
    setPendingPhotos([]);
    setShowForm(true);
    void loadPhotosForBitacora(b.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePhotoFiles = async (fileList: FileList | null, fromCamera: boolean) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    if (pendingPhotos.length + files.length > 10) {
      showToast('error', 'Puedes adjuntar máximo 10 fotografías por envío.');
      if (camInputRef.current) camInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      return;
    }
    setPhotoBusy(true);
    setPhotoPct(0);
    let addedCount = 0;
    let extractedCount = 0;
    try {
      for (const file of files) {
        const res = await extractTextFromCameraImage(file, (pct) => setPhotoPct(pct));
        const compressedUrl = await compressDataUrlForStorage(res.previewDataUrl);
        const photoId = `bph_tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const pageNumber = pendingPhotos.length + addedCount + 1;
        setPendingPhotos((prev) => [
          ...prev,
          { id: photoId, dataUrl: compressedUrl, name: res.fileName },
        ]);
        if (res.text) {
          extractedCount += 1;
          setTopicsDeveloped((prev) => {
            const cleanedPrev = prev.trim();
            const prefix = cleanedPrev ? `\n\n--- Página ${pageNumber} (foto) ---\n` : '';
            return `${cleanedPrev}${prefix}${res.text}`.slice(0, 3950);
          });
        }
        addedCount += 1;
      }
      setEvidenceNote((prev) => {
        const cleaned = prev.trim();
        if (/fotograf/i.test(cleaned)) return cleaned;
        const total = pendingPhotos.length + addedCount;
        const note = `Bitácora con ${total} fotografía(s) adjunta(s)`;
        return cleaned ? `${cleaned} · ${note}`.slice(0, 380) : note;
      });
      if (extractedCount > 0) {
        showToast(
          'success',
          `${addedCount} ${addedCount === 1 ? 'foto agregada' : 'fotos agregadas'} con lectura automática de texto. Revisa los temas antes de guardar.`
        );
      } else {
        showToast(
          'info',
          `${addedCount} ${addedCount === 1 ? 'foto agregada' : 'fotos agregadas'}. No se detectó texto legible automáticamente; puedes escribir un resumen breve o guardar la foto así.`
        );
      }
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'No se pudo procesar la fotografía.'
      );
    } finally {
      setPhotoBusy(false);
      setPhotoPct(0);
      if (fromCamera && camInputRef.current) camInputRef.current.value = '';
      if (!fromCamera && galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) {
      showToast('error', 'Selecciona una materia/grupo asignado para guardar la bitácora.');
      return;
    }
    const existingSavedCount = editingId ? photosByBitacora[editingId]?.length || 0 : 0;
    const hasPhotos = pendingPhotos.length > 0 || existingSavedCount > 0;
    const effectiveTopics =
      topicsDeveloped.trim().length >= 3
        ? topicsDeveloped.trim()
        : hasPhotos
          ? 'Bitácora enviada mediante fotografía adjunta.'
          : '';
    if (effectiveTopics.length < 3) {
      showToast('error', 'Describe los temas desarrollados o adjunta una fotografía de tu bitácora.');
      return;
    }
    setSaving(true);
    try {
      const totalPhotoCount = existingSavedCount + pendingPhotos.length;
      let finalEvidence = evidenceNote.trim();
      if (totalPhotoCount > 0 && !/foto/i.test(finalEvidence)) {
        const tag = `${totalPhotoCount} fotografía(s) adjunta(s)`;
        finalEvidence = finalEvidence ? `${finalEvidence} · ${tag}`.slice(0, 380) : tag;
      }

      const comparison = evaluateBitacoraConcordance({
        assignmentId: selectedAssignment.id,
        programId: selectedAssignment.programId,
        entryDate,
        topicsDeveloped: effectiveTopics,
        activitiesDone: activitiesDone.trim(),
        explicitClassId: classId || undefined,
        classes,
        programs,
      });

      let targetBitacoraId = editingId || '';
      if (editingId) {
        await updateAcademicBitacora(editingId, {
          classId: classId || comparison.matchedClass?.id || '',
          entryDate,
          classTime,
          durationMinutes,
          topicsDeveloped: effectiveTopics,
          activitiesDone: activitiesDone.trim(),
          observations: observations.trim(),
          progressPct,
          evidenceNote: finalEvidence,
          comparison,
        });
      } else {
        targetBitacoraId = await createAcademicBitacora({
          assignment: selectedAssignment,
          classId: classId || comparison.matchedClass?.id || '',
          entryDate,
          classTime,
          durationMinutes,
          topicsDeveloped: effectiveTopics,
          activitiesDone: activitiesDone.trim(),
          observations: observations.trim(),
          progressPct,
          evidenceNote: finalEvidence,
          comparison,
        });
      }

      // Upload attached photos into subcollection (keeps main doc compact)
      if (pendingPhotos.length > 0 && targetBitacoraId) {
        for (const ph of pendingPhotos) {
          await saveAcademicBitacoraPhoto(targetBitacoraId, {
            fileName: ph.name,
            dataUrl: ph.dataUrl,
            teacherUid: selectedAssignment.teacherUid,
            campus: selectedAssignment.campus,
          });
        }
        await loadPhotosForBitacora(targetBitacoraId, true);
      }

      showToast(
        'success',
        `${editingId ? 'Bitácora actualizada' : 'Bitácora diaria registrada'}${pendingPhotos.length > 0 ? ` con ${pendingPhotos.length} fotografía(s)` : ''}. Concordancia: ${getBitacoraConcordanceMeta(comparison.status).label}${comparison.score >= 0 ? ` (${comparison.score}%)` : ''}.`
      );
      resetForm();
      if (isAdmin) setShowForm(false);
      await onRefresh();
    } catch (err) {
      console.error(err);
      showToast('error', 'No se pudo guardar la bitácora o sus fotografías. Verifica tu conexión e inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecheckAll = async () => {
    if (bitacoras.length === 0) return;
    setRecheckingAll(true);
    try {
      let updated = 0;
      for (const b of filteredBitacoras) {
        const comp = evaluateBitacoraConcordance({
          assignmentId: b.assignmentId,
          programId: b.programId,
          entryDate: b.entryDate,
          topicsDeveloped: b.topicsDeveloped,
          activitiesDone: b.activitiesDone,
          explicitClassId: b.classId || undefined,
          classes,
          programs,
        });
        if (
          comp.status !== b.concordanceStatus ||
          comp.score !== b.concordanceScore ||
          (comp.matchedClass?.id || '') !== b.classId
        ) {
          await updateAcademicBitacora(b.id, {
            classId: comp.matchedClass?.id || b.classId,
            entryDate: b.entryDate,
            classTime: b.classTime,
            durationMinutes: b.durationMinutes,
            topicsDeveloped: b.topicsDeveloped,
            activitiesDone: b.activitiesDone,
            observations: b.observations,
            progressPct: b.progressPct,
            evidenceNote: b.evidenceNote,
            comparison: comp,
          });
          updated += 1;
        }
      }
      await onRefresh();
      showToast(
        'success',
        updated > 0
          ? `Se actualizaron ${updated} bitácora(s) tras comparar nuevamente con las clases diarias.`
          : 'Todas las bitácoras filtradas ya están actualizadas frente a las clases diarias.'
      );
    } catch (err) {
      console.error(err);
      showToast('error', 'No se pudo reevaluar la concordancia de todas las bitácoras.');
    } finally {
      setRecheckingAll(false);
    }
  };

  const handleSaveReview = async (b: AcademicBitacora) => {
    const draft = reviewDrafts[b.id] || {
      status: b.reviewStatus,
      comment: b.adminComment,
    };
    setReviewBusyId(b.id);
    try {
      await reviewAcademicBitacora(b.id, {
        reviewStatus: draft.status,
        adminComment: draft.comment.trim(),
      });
      showToast('success', 'Revisión de bitácora guardada.');
      await onRefresh();
    } catch (err) {
      console.error(err);
      showToast('error', 'No se pudo guardar la revisión.');
    } finally {
      setReviewBusyId(null);
    }
  };

  const handleDeleteSavedPhoto = async (bitacoraId: string, photoId: string) => {
    try {
      await deleteAcademicBitacoraPhoto(bitacoraId, photoId);
      setPhotosByBitacora((prev) => ({
        ...prev,
        [bitacoraId]: (prev[bitacoraId] || []).filter((p) => p.id !== photoId),
      }));
      setLightboxPhoto(null);
      showToast('success', 'Fotografía eliminada.');
    } catch (err) {
      console.error(err);
      showToast('error', 'No se pudo eliminar la fotografía.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      // Remove attached subcollection photos cleanly before deleting the bitácora
      const existingPhotos = await listAcademicBitacoraPhotos(
        deleteTarget.id,
        isAdmin,
        currentUid
      ).catch(() => [] as AcademicBitacoraPhoto[]);
      for (const ph of existingPhotos) {
        await deleteAcademicBitacoraPhoto(deleteTarget.id, ph.id).catch(() => undefined);
      }
      await deleteAcademicBitacora(deleteTarget.id);
      if (selectedCompareId === deleteTarget.id) setSelectedCompareId(null);
      setDeleteTarget(null);
      showToast('success', 'Bitácora eliminada.');
      await onRefresh();
    } catch (err) {
      console.error(err);
      showToast('error', 'No se pudo eliminar la bitácora.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleExportExcel = () => {
    if (filteredBitacoras.length === 0) {
      showToast('info', 'No hay bitácoras para exportar con los filtros actuales.');
      return;
    }
    const rows = filteredBitacoras.map((b) => {
      const matched = classes.find((c) => c.id === b.classId);
      return {
        Fecha: b.entryDate,
        Horario: b.classTime || '',
        'Duración (min)': b.durationMinutes,
        Plantel: campusLabel(b.campus),
        Docente: b.teacherName,
        Materia: b.subject,
        Grupo: b.groupName,
        'Temas desarrollados': b.topicsDeveloped,
        'Actividades realizadas': b.activitiesDone,
        Observaciones: b.observations,
        'Avance (%)': b.progressPct,
        Evidencia: b.evidenceNote,
        'Clase diaria comparada': matched ? `${matched.title} (${matched.classDate})` : 'Sin clase vinculada',
        Concordancia: getBitacoraConcordanceMeta(b.concordanceStatus).label,
        'Puntaje concordancia (%)': b.concordanceScore >= 0 ? b.concordanceScore : 'N/A',
        'Conceptos coincidentes': b.matchedKeywords.join(', '),
        'Conceptos no encontrados': b.missingKeywords.join(', '),
        'Estatus revisión': getBitacoraReviewMeta(b.reviewStatus).label,
        'Comentario Dirección': b.adminComment,
      };
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 24 },
      { wch: 24 }, { wch: 12 }, { wch: 42 }, { wch: 30 }, { wch: 28 },
      { wch: 10 }, { wch: 22 }, { wch: 32 }, { wch: 22 }, { wch: 16 },
      { wch: 28 }, { wch: 28 }, { wch: 15 }, { wch: 32 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, 'Bitácoras');
    XLSX.writeFile(wb, `Bitacoras_Diarias_${todayYmd()}.xlsx`);
    showToast('success', 'Archivo Excel de bitácoras descargado.');
  };

  const selectedBitacora = useMemo(
    () => filteredBitacoras.find((b) => b.id === selectedCompareId) || bitacoras.find((b) => b.id === selectedCompareId) || null,
    [filteredBitacoras, bitacoras, selectedCompareId]
  );

  const selectedComparison = useMemo(() => {
    if (!selectedBitacora) return null;
    return evaluateBitacoraConcordance({
      assignmentId: selectedBitacora.assignmentId,
      programId: selectedBitacora.programId,
      entryDate: selectedBitacora.entryDate,
      topicsDeveloped: selectedBitacora.topicsDeveloped,
      activitiesDone: selectedBitacora.activitiesDone,
      explicitClassId: selectedBitacora.classId || undefined,
      classes,
      programs,
    });
  }, [selectedBitacora, classes, programs]);

  return (
    <div className="space-y-4">
      <ModuleStepGuide moduleId="bitacoras" compact />
      {/* Header card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#0B243E]">
            <ClipboardList className="w-5 h-5" />
            <h3 className="text-base sm:text-lg font-bold">
              {isAdmin ? 'Bitácoras Diarias del Personal' : 'Mi Bitácora Diaria'}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Registra los temas desarrollados cada día y compara automáticamente su concordancia con la clase diaria subida y el avance del programa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => {
              if (showForm && !editingId) {
                setShowForm(false);
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B243E] hover:bg-[#13355A] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showForm && !editingId ? 'Ocultar formulario' : 'Nueva bitácora'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleRecheckAll()}
            disabled={recheckingAll || filteredBitacoras.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            {recheckingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Recomparar con clases</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total bitácoras', value: String(kpis.total), tone: 'text-slate-900', bg: 'bg-white border-slate-200' },
          { label: 'Concuerdan (≥70%)', value: String(kpis.concuerda), tone: 'text-emerald-800', bg: 'bg-emerald-50 border-emerald-200' },
          { label: 'Parcial (40–69%)', value: String(kpis.parcial), tone: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
          { label: 'No concuerdan', value: String(kpis.noConcuerda), tone: 'text-rose-800', bg: 'bg-rose-50 border-rose-200' },
          { label: 'Sin clase diaria', value: String(kpis.sinClase), tone: 'text-slate-700', bg: 'bg-slate-50 border-slate-200' },
          { label: 'Avance promedio', value: `${kpis.avgProgress}%`, tone: 'text-sky-900', bg: 'bg-sky-50 border-sky-200' },
        ].map((k) => (
          <div key={k.label} className={`rounded-xl border p-3.5 shadow-sm ${k.bg}`}>
            <p className="text-[11px] font-medium text-slate-600">{k.label}</p>
            <p className={`text-2xl font-bold mt-1 tabular-nums ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Register / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4 print:hidden"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {editingId ? 'Editar bitácora diaria' : 'Registrar nueva bitácora diaria'}
              </h4>
              <p className="text-xs text-slate-500">
                Al seleccionar grupo y fecha, el sistema vincula automáticamente la clase diaria para verificar si concuerdan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Cerrar formulario"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {assignments.length === 0 ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              Aún no hay materias/grupos asignados. Asigna al menos un grupo en <strong>Maestros y Grupos</strong> para registrar bitácoras.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Materia y grupo</span>
                  <select
                    value={activeAssignmentId}
                    disabled={Boolean(editingId)}
                    onChange={(e) => {
                      setAssignmentId(e.target.value);
                      setClassId('');
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none disabled:bg-slate-100"
                  >
                    {assignments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.subject} · {a.groupName} ({campusLabel(a.campus)}){isAdmin ? ` — ${a.teacherName}` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Fecha impartida</span>
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => {
                      setEntryDate(e.target.value);
                      setClassId('');
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Horario (opcional)</span>
                  <input
                    type="text"
                    maxLength={40}
                    placeholder="Ej. 08:00 - 08:50"
                    value={classTime}
                    onChange={(e) => setClassTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Duración (min)</span>
                  <input
                    type="number"
                    min={0}
                    max={600}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <label className="block space-y-1 lg:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Clase diaria vinculada para comparar (automática si se deja en Auto)
                  </span>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                  >
                    <option value="">Automática por fecha (±2 días)</option>
                    {classesForAssignment.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.classDate} · {c.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Avance reportado del programa (%)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={progressPct}
                      onChange={(e) => setProgressPct(Number(e.target.value))}
                      className="flex-1 accent-[#0B243E]"
                    />
                    <span className="w-12 text-right text-xs font-bold tabular-nums text-slate-900">
                      {progressPct}%
                    </span>
                  </div>
                </label>
              </div>

              {/* Photo upload zone (Camera + Gallery + OCR) */}
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center space-y-2.5">
                <input
                  ref={camInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => void handlePhotoFiles(e.target.files, true)}
                  className="hidden"
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handlePhotoFiles(e.target.files, false)}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => camInputRef.current?.click()}
                    disabled={photoBusy || saving}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-xs font-bold text-white cursor-pointer"
                  >
                    {photoBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                    <span>{photoBusy ? `Leyendo foto (${photoPct}%)…` : 'Tomar foto (Cámara)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={photoBusy || saving}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-60 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-[#0B243E]" />
                    <span>Subir foto(s) de galería</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Sube una o varias fotos de tu bitácora (a mano o impresa). El sistema lee el texto automáticamente y guarda las fotos como evidencia.
                </p>

                {pendingPhotos.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    {pendingPhotos.map((ph, idx) => (
                      <div key={ph.id} className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxPhoto({
                              dataUrl: ph.dataUrl,
                              fileName: ph.name,
                              subtitle: `Vista previa · Página ${idx + 1} (por guardar)`,
                            })
                          }
                          className="block cursor-pointer"
                          title="Ver foto en grande"
                        >
                          <img
                            src={ph.dataUrl}
                            alt={`Página ${idx + 1}`}
                            className="w-16 h-20 object-cover rounded-lg border border-slate-300 bg-white hover:border-[#0B243E]"
                          />
                        </button>
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-[10px] font-bold text-white pointer-events-none">
                          P.{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingPhotos((prev) => prev.filter((item) => item.id !== ph.id))
                          }
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                          aria-label="Quitar foto"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {editingId && (photosByBitacora[editingId]?.length || 0) > 0 && (
                  <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-600">
                      Fotos ya guardadas ({photosByBitacora[editingId].length})
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {photosByBitacora[editingId].map((ph, idx) => (
                        <div key={ph.id} className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxPhoto({
                                bitacoraId: editingId,
                                photoId: ph.id,
                                dataUrl: ph.dataUrl,
                                fileName: ph.fileName,
                                subtitle: `Foto guardada #${idx + 1}`,
                                canDelete: true,
                              })
                            }
                            className="block cursor-pointer"
                          >
                            <img
                              src={ph.dataUrl}
                              alt={ph.fileName}
                              className="w-16 h-20 object-cover rounded-lg border border-emerald-300 bg-white"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteSavedPhoto(editingId, ph.id)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                            aria-label="Eliminar foto guardada"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Temas desarrollados en clase {pendingPhotos.length === 0 && !(editingId && (photosByBitacora[editingId]?.length || 0) > 0) ? '*' : '(se llena solo al leer la foto o puedes editarlo)'}
                </span>
                <textarea
                  required={pendingPhotos.length === 0 && !(editingId && (photosByBitacora[editingId]?.length || 0) > 0)}
                  maxLength={3950}
                  rows={4}
                  placeholder="Describe los temas, subtemas y conceptos explicados realmente durante la sesión, o sube una foto arriba..."
                  value={topicsDeveloped}
                  onChange={(e) => setTopicsDeveloped(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Actividades, ejercicios o tareas realizadas
                  </span>
                  <textarea
                    maxLength={1950}
                    rows={3}
                    placeholder="Ej. Resolución de guía página 14, práctica en equipo..."
                    value={activitiesDone}
                    onChange={(e) => setActivitiesDone(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Observaciones / incidencias del grupo
                  </span>
                  <textarea
                    maxLength={1950}
                    rows={3}
                    placeholder="Ej. Asistencia baja, se retomará el ejemplo 3 en la siguiente sesión..."
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Evidencia o referencia (opcional)
                </span>
                <input
                  type="text"
                  maxLength={380}
                  placeholder="Ej. Lista de firmas aula 4, fotos en carpeta del grupo, actividad en Moodle..."
                  value={evidenceNote}
                  onChange={(e) => setEvidenceNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
                />
              </label>

              {/* Live concordance preview */}
              {livePreview && (
                <div
                  className={`rounded-xl border p-3.5 text-xs space-y-2 ${getBitacoraConcordanceMeta(livePreview.status).badgeClass}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <GitCompare className="w-4 h-4" />
                      Vista previa: {getBitacoraConcordanceMeta(livePreview.status).label}
                      {livePreview.score >= 0 ? ` (${livePreview.score}%)` : ''}
                    </span>
                    {livePreview.matchedClass && (
                      <span className="font-semibold">
                        Clase: {livePreview.matchedClass.title} ({formatDateEs(livePreview.matchedClass.classDate)})
                      </span>
                    )}
                  </div>
                  <p>{livePreview.summary}</p>
                  {livePreview.matchedKeywords.length > 0 && (
                    <p>
                      <strong>Coincidencias:</strong> {livePreview.matchedKeywords.slice(0, 10).join(', ')}
                    </p>
                  )}
                  {livePreview.missingKeywords.length > 0 && (
                    <p>
                      <strong>No hallados en la clase diaria:</strong> {livePreview.missingKeywords.slice(0, 10).join(', ')}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    if (isAdmin) setShowForm(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#13355A] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookCheck className="w-3.5 h-3.5" />}
                  <span>{editingId ? 'Guardar cambios' : 'Guardar bitácora'}</span>
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-sm print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar tema, docente, grupo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-xs text-slate-900 focus:border-[#0B243E] focus:outline-none"
            />
          </div>

          {isAdmin && (
            <select
              value={filterCampus}
              onChange={(e) => setFilterCampus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
            >
              <option value="todos">Todos los planteles</option>
              <option value="saltillo">Saltillo</option>
              <option value="ramos-arizpe">Ramos Arizpe</option>
            </select>
          )}

          {isAdmin && (
            <select
              value={filterTeacher}
              onChange={(e) => setFilterTeacher(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
            >
              <option value="todos">Todos los docentes</option>
              {teacherOptions.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          )}

          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
          >
            <option value="todos">Todas las materias</option>
            {subjectOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={filterConcordance}
            onChange={(e) => setFilterConcordance(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
          >
            <option value="todos">Toda concordancia</option>
            <option value="concuerda">Concuerda (≥70%)</option>
            <option value="parcial">Parcial (40–69%)</option>
            <option value="no_concuerda">No concuerda (&lt;40%)</option>
            <option value="sin_clase">Sin clase diaria</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span>Desde</span>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-900"
            />
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span>Hasta</span>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-900"
            />
          </label>
          {(filterCampus !== 'todos' ||
            filterTeacher !== 'todos' ||
            filterSubject !== 'todos' ||
            filterConcordance !== 'todos' ||
            filterDateFrom ||
            filterDateTo ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilterCampus('todos');
                setFilterTeacher('todos');
                setFilterSubject('todos');
                setFilterConcordance('todos');
                setFilterDateFrom('');
                setFilterDateTo('');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer ml-auto"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Bitácora List */}
      <div className="space-y-3">
        {filteredBitacoras.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
            <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No hay bitácoras registradas</p>
            <p className="text-xs text-slate-500 mt-1">
              {bitacoras.length === 0
                ? 'Haz clic en "Nueva bitácora" para registrar los temas desarrollados del día.'
                : 'Ajusta los filtros para ver otros registros.'}
            </p>
          </div>
        ) : (
          filteredBitacoras.map((b) => {
            const concMeta = getBitacoraConcordanceMeta(b.concordanceStatus);
            const revMeta = getBitacoraReviewMeta(b.reviewStatus);
            const matchedClass = classes.find((c) => c.id === b.classId) || null;
            const isExpanded = selectedCompareId === b.id;
            const draft = reviewDrafts[b.id] || {
              status: b.reviewStatus,
              comment: b.adminComment,
            };

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3 break-inside-avoid"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-[#0B243E]" />
                        {formatDateEs(b.entryDate)}
                      </span>
                      {b.classTime && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {b.classTime}
                        </span>
                      )}
                      <span>{b.durationMinutes} min</span>
                      <span>· {campusLabel(b.campus)}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {b.subject} · Grupo {b.groupName}
                      {isAdmin && (
                        <span className="font-normal text-slate-600"> — {b.teacherName}</span>
                      )}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <span className={`px-2.5 py-1 rounded-md border text-[11px] font-bold ${concMeta.badgeClass}`}>
                      {concMeta.shortLabel}
                      {b.concordanceScore >= 0 ? ` · ${b.concordanceScore}%` : ''}
                    </span>
                    <span className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold ${revMeta.badgeClass}`}>
                      {revMeta.label}
                    </span>
                    <span className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700 tabular-nums">
                      Avance {b.progressPct}%
                    </span>
                  </div>
                </div>

                {/* Main content */}
                <div className="text-xs text-slate-800 whitespace-pre-line leading-relaxed bg-slate-50/70 rounded-xl p-3 border border-slate-100">
                  <strong className="text-slate-900">Temas desarrollados: </strong>
                  {b.topicsDeveloped}
                </div>

                {(b.activitiesDone || b.observations || b.evidenceNote) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {b.activitiesDone && (
                      <div className="rounded-lg border border-slate-100 p-2.5">
                        <p className="font-semibold text-slate-700 mb-0.5">Actividades / ejercicios</p>
                        <p className="text-slate-600 whitespace-pre-line">{b.activitiesDone}</p>
                      </div>
                    )}
                    {b.observations && (
                      <div className="rounded-lg border border-slate-100 p-2.5">
                        <p className="font-semibold text-slate-700 mb-0.5">Observaciones</p>
                        <p className="text-slate-600 whitespace-pre-line">{b.observations}</p>
                      </div>
                    )}
                    {b.evidenceNote && (
                      <div className="rounded-lg border border-slate-100 p-2.5 md:col-span-2">
                        <p className="font-semibold text-slate-700 mb-0.5">Evidencia / referencia</p>
                        <p className="text-slate-600">{b.evidenceNote}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Concordance summary line */}
                {b.concordanceSummary && (
                  <div className={`rounded-xl border px-3 py-2 text-xs flex items-start gap-2 ${concMeta.badgeClass}`}>
                    {b.concordanceStatus === 'concuerda' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-medium">{b.concordanceSummary}</p>
                      {matchedClass && (
                        <p className="text-[11px] opacity-90 mt-0.5">
                          Clase vinculada: <strong>{matchedClass.title}</strong> ({formatDateEs(matchedClass.classDate)})
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {b.adminComment && (
                  <p className="text-xs bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-amber-900">
                    <strong>Dirección:</strong> {b.adminComment}
                  </p>
                )}

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 print:hidden">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = isExpanded ? null : b.id;
                        setSelectedCompareId(next);
                        if (next) void loadPhotosForBitacora(b.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <GitCompare className="w-3.5 h-3.5 text-[#0B243E]" />
                      <span>{isExpanded ? 'Ocultar comparativo' : 'Comparar con clase diaria'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const list = await loadPhotosForBitacora(b.id);
                        if (list.length === 0) {
                          showToast('info', 'Esta bitácora no tiene fotografías adjuntas.');
                          return;
                        }
                        setLightboxPhoto({
                          bitacoraId: b.id,
                          photoId: list[0].id,
                          dataUrl: list[0].dataUrl,
                          fileName: list[0].fileName,
                          subtitle: `${b.subject} · Grupo ${b.groupName} (${formatDateEs(b.entryDate)})`,
                          canDelete: true,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      {loadingPhotosId === b.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Images className="w-3.5 h-3.5 text-emerald-700" />
                      )}
                      <span>
                        Ver fotos
                        {photosByBitacora[b.id] ? ` (${photosByBitacora[b.id].length})` : ''}
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isAdmin &&
                      (b.concordanceStatus === 'no_concuerda' || b.concordanceStatus === 'sin_clase' || b.concordanceStatus === 'parcial') &&
                      renderWaAlertTrigger &&
                      renderWaAlertTrigger({
                        title: `Aviso Bitácora · ${b.teacherName}`,
                        label: 'Avisar por WhatsApp',
                        className: 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-[11px] font-bold',
                        message:
                          `REVISIÓN DE BITÁCORA DIARIA\n` +
                          `Docente: ${b.teacherName}\n` +
                          `Materia y grupo: ${b.subject} · ${b.groupName}\n` +
                          `Fecha: ${formatDateEs(b.entryDate)}\n` +
                          `Estado: ${concMeta.label}${b.concordanceScore >= 0 ? ` (${b.concordanceScore}%)` : ''}\n` +
                          `Detalle: ${b.concordanceSummary}`,
                      })}
                    <button
                      type="button"
                      onClick={() => handleEdit(b)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(b)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-rose-800 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Side-by-Side Comparison + Admin Review */}
                {isExpanded && selectedBitacora?.id === b.id && selectedComparison && (
                  <div className="border-t border-slate-200 pt-3 space-y-3">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                        <p className="text-xs font-bold text-[#0B243E]">
                          Bitácora del docente ({formatDateEs(b.entryDate)})
                        </p>
                        <p className="text-xs text-slate-800 whitespace-pre-line">{b.topicsDeveloped}</p>
                        {b.activitiesDone && (
                          <p className="text-[11px] text-slate-600">
                            <strong>Actividades:</strong> {b.activitiesDone}
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-3 space-y-2">
                        <p className="text-xs font-bold text-[#0B243E]">
                          Clase diaria registrada
                          {selectedComparison.matchedClass
                            ? ` (${formatDateEs(selectedComparison.matchedClass.classDate)})`
                            : ''}
                        </p>
                        {selectedComparison.matchedClass ? (
                          <>
                            <p className="text-xs font-semibold text-slate-900">
                              {selectedComparison.matchedClass.title}
                            </p>
                            {selectedComparison.matchedClass.aiMatchedTopics.length > 0 && (
                              <p className="text-[11px] text-slate-700">
                                <strong>Temas detectados:</strong>{' '}
                                {selectedComparison.matchedClass.aiMatchedTopics.slice(0, 12).join(' · ')}
                              </p>
                            )}
                            <p className="text-xs text-slate-700 whitespace-pre-line max-h-48 overflow-y-auto pr-1">
                              {selectedComparison.matchedClass.extractedText.slice(0, 1200) ||
                                'Sin texto extraído en la clase diaria.'}
                              {selectedComparison.matchedClass.extractedText.length > 1200 ? '…' : ''}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-slate-600">
                            No hay ninguna clase diaria subida para este grupo en ±2 días respecto a la fecha de esta bitácora.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
                      <div className="rounded-lg bg-emerald-50/80 border border-emerald-200 p-2.5 text-emerald-900">
                        <strong>Conceptos coincidentes ({selectedComparison.matchedKeywords.length}):</strong>{' '}
                        {selectedComparison.matchedKeywords.length > 0
                          ? selectedComparison.matchedKeywords.join(', ')
                          : 'Ninguno'}
                      </div>
                      <div className="rounded-lg bg-rose-50/80 border border-rose-200 p-2.5 text-rose-900">
                        <strong>No encontrados en clase ({selectedComparison.missingKeywords.length}):</strong>{' '}
                        {selectedComparison.missingKeywords.length > 0
                          ? selectedComparison.missingKeywords.join(', ')
                          : 'Ninguno'}
                      </div>
                    </div>

                    {selectedComparison.programProgressEstimate !== null && (
                      <p className="text-[11px] text-slate-600">
                        Coincidencia estimada de esta sesión respecto a los temas del Programa SEP:{' '}
                        <strong>{selectedComparison.programProgressEstimate}%</strong>
                      </p>
                    )}

                    {/* Attached Photos inside Comparison Panel */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#0B243E] inline-flex items-center gap-1.5">
                          <Images className="w-3.5 h-3.5" />
                          Fotografías adjuntas de la bitácora
                        </p>
                        {loadingPhotosId === b.id && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
                        )}
                      </div>
                      {photosByBitacora[b.id] && photosByBitacora[b.id].length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {photosByBitacora[b.id].map((ph, idx) => (
                            <button
                              key={ph.id}
                              type="button"
                              onClick={() =>
                                setLightboxPhoto({
                                  bitacoraId: b.id,
                                  photoId: ph.id,
                                  dataUrl: ph.dataUrl,
                                  fileName: ph.fileName,
                                  subtitle: `${b.subject} · Grupo ${b.groupName} (${formatDateEs(b.entryDate)}) · Foto ${idx + 1}`,
                                  canDelete: true,
                                })
                              }
                              className="relative group cursor-pointer"
                            >
                              <img
                                src={ph.dataUrl}
                                alt={ph.fileName}
                                className="w-20 h-24 object-cover rounded-lg border border-slate-300 bg-white group-hover:border-[#0B243E]"
                              />
                              <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-[10px] font-bold text-white">
                                #{idx + 1}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : loadingPhotosId === b.id ? (
                        <p className="text-[11px] text-slate-500">Cargando fotografías…</p>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          No hay fotografías adjuntas en este registro.
                        </p>
                      )}
                    </div>

                    {/* Admin Review Controls */}
                    {isAdmin && (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5 print:hidden">
                        <p className="text-xs font-bold text-slate-900">Dictamen de Dirección</p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setReviewDrafts((prev) => ({
                                ...prev,
                                [b.id]: {
                                  status: e.target.value as BitacoraReviewStatus,
                                  comment: draft.comment,
                                },
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="aprobado">Aprobada</option>
                            <option value="observaciones">Con observaciones</option>
                            <option value="no_cumple">No cumple</option>
                          </select>
                          <input
                            type="text"
                            maxLength={950}
                            placeholder="Comentario u observación para el docente..."
                            value={draft.comment}
                            onChange={(e) =>
                              setReviewDrafts((prev) => ({
                                ...prev,
                                [b.id]: {
                                  status: draft.status,
                                  comment: e.target.value,
                                },
                              }))
                            }
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                          <button
                            type="button"
                            disabled={reviewBusyId === b.id}
                            onClick={() => void handleSaveReview(b)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13355A] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                          >
                            {reviewBusyId === b.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            <span>Guardar revisión</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4">
            <h4 className="text-base font-bold text-slate-900">¿Eliminar esta bitácora?</h4>
            <p className="text-xs text-slate-600">
              Se eliminará el registro de <strong>{deleteTarget.subject} · {deleteTarget.groupName}</strong> del{' '}
              <strong>{formatDateEs(deleteTarget.entryDate)}</strong>. Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {deleteBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Eliminar</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Photo Lightbox Viewer Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B243E] text-white px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{lightboxPhoto.fileName}</p>
                {lightboxPhoto.subtitle && (
                  <p className="text-[11px] text-sky-200 truncate">{lightboxPhoto.subtitle}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={lightboxPhoto.dataUrl}
                  download={lightboxPhoto.fileName}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Descargar</span>
                </a>
                {lightboxPhoto.canDelete && lightboxPhoto.bitacoraId && lightboxPhoto.photoId && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleDeleteSavedPhoto(
                        lightboxPhoto.bitacoraId!,
                        lightboxPhoto.photoId!
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Eliminar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
                  aria-label="Cerrar visor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              <img
                src={lightboxPhoto.dataUrl}
                alt={lightboxPhoto.fileName}
                className="max-w-full max-h-[72vh] object-contain rounded-lg shadow"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
