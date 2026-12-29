import * as XLSX from 'xlsx';
import type { CampusId } from '../campusConfig';
import type { AcademicCampusScope, AcademicProgram } from './academicService';
import { extractTextFromAcademicFile } from './academicDocExtractor';

export type ImportedStaffRole = 'docente' | 'admin' | 'secretaria' | 'asesor';

export interface StaffProfileMeta {
  profile: string;
  updatedAt: string;
}

export interface ParsedStaffRow {
  id: string;
  selected: boolean;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  role: ImportedStaffRole;
  campus: AcademicCampusScope;
  profile: string;
  semesterHint: string;
  groupName: string;
  subjectHint: string;
  scheduleDays: string[];
  expectedWeeklyClasses: number;
  matchedProgramIds: string[];
  matchReason: string;
  existingTeacherUid?: string;
  rawLine?: string;
}

export interface ImportedCredentialRow {
  fullName: string;
  role: ImportedStaffRole;
  profile: string;
  campus: string;
  email: string;
  username: string;
  password: string;
  assignedSubjects: string;
  status: string;
}

const TEACHER_PROFILES_STORAGE_KEY = 'cbds_teacher_profiles_v1';

export const STANDARD_TEACHER_PROFILES = [
  'Ciencias Sociales',
  'Inglés',
  'Matemáticas',
  'Lengua y Comunicación',
  'Ciencias Experimentales',
  'Química',
  'Biología',
  'Física',
  'Informática y Tecnología',
  'Humanidades y Filosofía',
  'Administración y Contabilidad',
  'Educación Física',
  'Artes y Cultura',
  'Orientación y Tutoría',
  'General / Multidisciplinario',
] as const;

interface ProfileRule {
  label: string;
  profileKeywords: string[];
  subjectKeywords: string[];
}

const PROFILE_RULES: ProfileRule[] = [
  {
    label: 'Ciencias Sociales',
    profileKeywords: [
      'ciencias sociales', 'sociales', 'historia', 'sociologia', 'derecho',
      'economia', 'politica', 'geografia', 'civica', 'ciudadania', 'antropologia',
      'ciencia politica', 'estructura socioeconomica',
    ],
    subjectKeywords: [
      'ciencias sociales', 'historia', 'sociologia', 'derecho', 'economia',
      'geografia', 'politica', 'sociedad', 'ciudadania', 'civica', 'antropologia',
      'socioeconom', 'conciencia historica', 'mexico', 'universal', 'contemporaneo',
    ],
  },
  {
    label: 'Inglés',
    profileKeywords: [
      'ingles', 'english', 'idioma', 'lengua extranjera', 'lengua adicional',
      'traduccion', 'toefl', 'tesol', 'elt', 'bilingue',
    ],
    subjectKeywords: [
      'ingles', 'english', 'lengua adicional', 'lengua extranjera', 'idioma',
    ],
  },
  {
    label: 'Matemáticas',
    profileKeywords: [
      'matematica', 'matematicas', 'calculo', 'algebra', 'geometria',
      'trigonometria', 'estadistica', 'probabilidad', 'actuaria', 'finanzas',
      'pensamiento matematico', 'ingenieria industrial', 'ingenieria civil',
    ],
    subjectKeywords: [
      'matematica', 'matematicas', 'pensamiento matematico', 'calculo',
      'algebra', 'geometria', 'trigonometria', 'estadistica', 'probabilidad',
      'aritmetica', 'temas selectos de matematicas',
    ],
  },
  {
    label: 'Lengua y Comunicación',
    profileKeywords: [
      'espanol', 'lengua', 'comunicacion', 'literatura', 'redaccion',
      'lectura', 'letras', 'linguistica', 'periodismo', 'taller de lectura',
      'ciencias de la comunicacion',
    ],
    subjectKeywords: [
      'lengua y comunicacion', 'espanol', 'literatura', 'lectura', 'redaccion',
      'comunicacion', 'expresion', 'ortografia', 'texto', 'etym', 'etimologias',
    ],
  },
  {
    label: 'Química',
    profileKeywords: ['quimica', 'quimico', 'ingeniero quimico', 'bioquimica'],
    subjectKeywords: ['quimica', 'materia', 'energia', 'interacciones', 'reacciones', 'organica', 'inorganica'],
  },
  {
    label: 'Biología',
    profileKeywords: ['biologia', 'biologo', 'ecologia', 'salud', 'medicina', 'enfermeria', 'ciencias de la salud', 'nutricion'],
    subjectKeywords: ['biologia', 'ecologia', 'medio ambiente', 'salud', 'vida', 'ecosistema', 'anatomia', 'fisiologia'],
  },
  {
    label: 'Física',
    profileKeywords: ['fisica', 'fisico', 'mecanica', 'ingenieria mecanica', 'electronica', 'electrica'],
    subjectKeywords: ['fisica', 'energia', 'movimiento', 'mecanica', 'optica', 'electricidad', 'ondas', 'termodinamica'],
  },
  {
    label: 'Ciencias Experimentales',
    profileKeywords: ['ciencias experimentales', 'experimentales', 'ciencias naturales', 'naturales', 'laboratorio'],
    subjectKeywords: ['ciencias', 'experimental', 'naturaleza', 'quimica', 'biologia', 'fisica', 'ecologia', 'salud', 'conservacion'],
  },
  {
    label: 'Informática y Tecnología',
    profileKeywords: [
      'informatica', 'computacion', 'sistemas', 'tecnologia', 'programacion',
      'software', 'tic', 'tacs', 'digital', 'cultura digital', 'redes',
      'ingeniero en sistemas', 'cibernetica', 'robotica', 'multimedia',
    ],
    subjectKeywords: [
      'informatica', 'computacion', 'cultura digital', 'tecnologia', 'tic',
      'programacion', 'ofimatica', 'excel', 'datos', 'capturista', 'reparacion',
      'redes', 'software', 'hardware', 'sistemas', 'digital',
    ],
  },
  {
    label: 'Humanidades y Filosofía',
    profileKeywords: [
      'humanidades', 'filosofia', 'etica', 'logica', 'estetica', 'psicologia',
      'pedagogia', 'educacion', 'historia del pensamiento',
    ],
    subjectKeywords: [
      'humanidades', 'filosofia', 'etica', 'logica', 'estetica', 'valores',
      'psicologia', 'desarrollo humano', 'socioemocional',
    ],
  },
  {
    label: 'Administración y Contabilidad',
    profileKeywords: [
      'administracion', 'contabilidad', 'contador', 'contaduria', 'finanzas',
      'mercadotecnia', 'negocios', 'empresas', 'recursos humanos', 'fiscal',
      'asistente contable', 'comercio', 'economia administrativa',
    ],
    subjectKeywords: [
      'administracion', 'contabilidad', 'contable', 'finanzas', 'fiscal',
      'mercadotecnia', 'emprendimiento', 'empresa', 'economia', 'nomina',
      'costos', 'negocios', 'auditoria', 'impuestos',
    ],
  },
  {
    label: 'Educación Física',
    profileKeywords: ['educacion fisica', 'deporte', 'deportes', 'cultura fisica', 'entrenador', 'activacion'],
    subjectKeywords: ['educacion fisica', 'deporte', 'activacion', 'actividad fisica', 'corporal', 'recreacion'],
  },
  {
    label: 'Artes y Cultura',
    profileKeywords: ['artes', 'arte', 'musica', 'danza', 'teatro', 'dibujo', 'pintura', 'diseno', 'belleza', 'estetica'],
    subjectKeywords: ['artes', 'arte', 'apreciacion', 'musica', 'danza', 'teatro', 'dibujo', 'belleza', 'diseno', 'cultural'],
  },
  {
    label: 'Orientación y Tutoría',
    profileKeywords: ['orientacion', 'tutoria', 'tutor', 'vocacional', 'socioemocional', 'trabajo social', 'psicopedagogia'],
    subjectKeywords: ['orientacion', 'tutoria', 'socioemocional', 'proyecto de vida', 'vocacional', 'habilidades', 'formacion'],
  },
];

export function stripAccents(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function makeRowId(): string {
  return `imp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function loadTeacherProfilesMap(): Record<string, StaffProfileMeta> {
  try {
    const raw = window.localStorage.getItem(TEACHER_PROFILES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, StaffProfileMeta>) : {};
  } catch {
    return {};
  }
}

export function saveTeacherProfileMeta(key: string, profile: string): void {
  const cleanKey = key.trim().toLowerCase();
  const cleanProfile = profile.trim().slice(0, 120);
  if (!cleanKey || !cleanProfile) return;
  try {
    const cur = loadTeacherProfilesMap();
    cur[cleanKey] = {
      profile: cleanProfile,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(TEACHER_PROFILES_STORAGE_KEY, JSON.stringify(cur));
  } catch {
    // ignore quota errors
  }
}

export function detectRoleFromText(rawRole: string, hasAcademicProfileOrSubject = false): ImportedStaffRole {
  const n = stripAccents(rawRole);
  if (!n) return hasAcademicProfileOrSubject ? 'docente' : 'docente';
  if (/(admin|director|directora|subdirector|coordinador|coordinadora|gerente|control total)/.test(n)) {
    return 'admin';
  }
  if (/(secretaria|secretario|control escolar|recepcion|administrativo|administrativa|asistente|cajera|cajero|cobranza|contabilidad|rh|recursos humanos|prefect)/.test(n)) {
    return 'secretaria';
  }
  if (/(asesor|asesora|promotor|promotora|ventas|inscripciones|mercadotecnia|difusion)/.test(n)) {
    return 'asesor';
  }
  if (/(docente|maestro|maestra|profesor|profesora|catedratic|instructor|tutor)/.test(n)) {
    return 'docente';
  }
  return hasAcademicProfileOrSubject ? 'docente' : 'secretaria';
}

export function normalizeCampusFromText(raw: string, fallback: AcademicCampusScope = 'saltillo'): AcademicCampusScope {
  const n = stripAccents(raw);
  if (!n) return fallback;
  if (/(ambos|dos|todos|saltillo.*ramos|ramos.*saltillo)/.test(n)) return 'ambos';
  if (/(ramos|arizpe|cobara)/.test(n)) return 'ramos-arizpe';
  if (/(saltillo|cbds|zaragoza|eficiencia)/.test(n)) return 'saltillo';
  return fallback;
}

export function normalizeSemesterNumber(raw: string): number {
  const n = stripAccents(raw);
  if (!n) return 99;
  const digit = n.match(/\b([1-6])\b/);
  if (digit) return Number(digit[1]);
  if (/primer|1er|1o|1º|\bi\b/.test(n)) return 1;
  if (/segund|2do|2o|2º|\bii\b/.test(n)) return 2;
  if (/tercer|3er|3o|3º|\biii\b/.test(n)) return 3;
  if (/cuart|4to|4o|4º|\biv\b/.test(n)) return 4;
  if (/quint|5to|5o|5º|\bv\b/.test(n)) return 5;
  if (/sext|6to|6o|6º|\bvi\b/.test(n)) return 6;
  return 99;
}

export function formatSemesterLabel(raw: string): string {
  const num = normalizeSemesterNumber(raw);
  if (num >= 1 && num <= 6) return `${num}° Semestre`;
  return raw.trim();
}

export function normalizeProfileLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const n = stripAccents(trimmed);
  for (const rule of PROFILE_RULES) {
    if (stripAccents(rule.label) === n) return rule.label;
    if (rule.profileKeywords.some((kw) => n.includes(kw))) return rule.label;
  }
  return trimmed
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
    .slice(0, 80);
}

export function inferProfileFromRowText(text: string): string {
  const n = stripAccents(text);
  if (!n) return '';
  let bestLabel = '';
  let bestLen = 0;
  for (const rule of PROFILE_RULES) {
    for (const kw of rule.profileKeywords) {
      if (n.includes(kw) && kw.length > bestLen) {
        bestLen = kw.length;
        bestLabel = rule.label;
      }
    }
  }
  return bestLabel;
}

export function parseScheduleDays(raw: string): string[] {
  const n = stripAccents(raw);
  if (!n) return ['Lun', 'Mié', 'Vie'];
  const found: string[] = [];
  if (/\b(lun|lunes|l-m|l)\b/.test(n) || n.includes('lun')) found.push('Lun');
  if (/\b(mar|martes)\b/.test(n) || n.includes('mar')) found.push('Mar');
  if (/\b(mie|miercoles)\b/.test(n) || n.includes('mie')) found.push('Mié');
  if (/\b(jue|jueves)\b/.test(n) || n.includes('jue')) found.push('Jue');
  if (/\b(vie|viernes)\b/.test(n) || n.includes('vie')) found.push('Vie');
  if (/\b(sab|sabado)\b/.test(n) || n.includes('sab')) found.push('Sáb');
  return found.length > 0 ? Array.from(new Set(found)) : ['Lun', 'Mié', 'Vie'];
}

export function buildUsernameFromNameOrEmail(fullName: string, email: string): string {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail.includes('@')) {
    const local = cleanEmail.split('@')[0].replace(/[^a-z0-9._-]/g, '');
    if (local.length >= 3) return local.slice(0, 32);
  }
  const parts = stripAccents(fullName)
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]}.${parts[1]}`.slice(0, 32);
  }
  return (parts[0] || `usuario${Math.floor(Math.random() * 900 + 100)}`).slice(0, 32);
}

export function generateTempPassword(seed = ''): string {
  const clean = stripAccents(seed).replace(/[^a-z]/g, '').slice(0, 4);
  const tag = clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Cbds';
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  return `${tag}${digits}!`;
}

/**
 * Matches a teacher row (profile, subjectHint, semesterHint, campus) against the
 * uploaded AcademicProgram catalog and returns sorted matching program IDs.
 */
export function matchProgramsForTeacher(
  row: Pick<ParsedStaffRow, 'role' | 'profile' | 'subjectHint' | 'semesterHint' | 'campus'>,
  programs: AcademicProgram[]
): { programIds: string[]; reason: string; inferredSemester: string } {
  if (row.role !== 'docente' || programs.length === 0) {
    return { programIds: [], reason: row.role === 'docente' ? 'Sin programas cargados' : 'Personal no docente', inferredSemester: row.semesterHint };
  }

  const normProfile = stripAccents(row.profile);
  const normSubjectHint = stripAccents(row.subjectHint);
  const targetSemNum = normalizeSemesterNumber(row.semesterHint);

  const profileRules = PROFILE_RULES.filter(
    (r) =>
      stripAccents(r.label) === normProfile ||
      r.profileKeywords.some((kw) => normProfile && normProfile.includes(kw))
  );
  const profileTokens = normProfile
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 4 && !['ciencias', 'general', 'educacion', 'area', 'perfil'].includes(t));

  const scored: Array<{ program: AcademicProgram; score: number; reasons: string[] }> = [];

  for (const p of programs) {
    const pCampusOk =
      row.campus === 'ambos' || p.campus === 'ambos' || p.campus === row.campus;
    const pSubj = stripAccents(`${p.subject} ${p.title}`);
    const pSemNum = normalizeSemesterNumber(p.semester);

    let score = 0;
    const reasons: string[] = [];

    // 1. Direct subject hint match (strongest)
    if (normSubjectHint) {
      if (pSubj.includes(normSubjectHint) || normSubjectHint.includes(stripAccents(p.subject))) {
        score += 120;
        reasons.push('Coincide materia');
      } else {
        const hintWords = normSubjectHint.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
        const hits = hintWords.filter((w) => pSubj.includes(w));
        if (hits.length > 0) {
          score += hits.length * 30;
          reasons.push(`Materia (${hits.slice(0, 2).join(', ')})`);
        }
      }
    }

    // 2. Profile keyword match
    if (normProfile) {
      for (const rule of profileRules) {
        const matchedKw = rule.subjectKeywords.filter((kw) => pSubj.includes(kw));
        if (matchedKw.length > 0) {
          score += 55 + matchedKw.length * 10;
          reasons.push(`Perfil ${rule.label}`);
          break;
        }
      }
      if (score === 0) {
        const tokenHits = profileTokens.filter((t) => pSubj.includes(t));
        if (tokenHits.length > 0) {
          score += 40 + tokenHits.length * 10;
          reasons.push(`Perfil (${tokenHits[0]})`);
        }
      }
    }

    // 3. Semester alignment bonus
    if (targetSemNum >= 1 && targetSemNum <= 6) {
      if (pSemNum === targetSemNum) {
        score += 25;
        reasons.push(`Sem. ${targetSemNum}°`);
      } else if (pSemNum >= 1 && pSemNum <= 6) {
        score -= 10;
      }
    }

    // 4. Campus bonus
    if (pCampusOk) {
      score += 5;
    }

    if (score >= 45) {
      scored.push({ program: p, score, reasons });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const semA = normalizeSemesterNumber(a.program.semester);
    const semB = normalizeSemesterNumber(b.program.semester);
    if (semA !== semB) return semA - semB;
    return a.program.subject.localeCompare(b.program.subject, 'es');
  });

  if (scored.length === 0) {
    return {
      programIds: [],
      reason: row.profile || row.subjectHint ? 'Sin coincidencia en catálogo' : 'Sin perfil especificado',
      inferredSemester: row.semesterHint,
    };
  }

  // If teacher gave an explicit subject hint, take the top exact match(es); otherwise pick top 1 per distinct match score tier
  const topScore = scored[0].score;
  const threshold = normSubjectHint ? Math.max(70, topScore - 15) : Math.max(55, topScore - 20);
  const picked = scored.filter((s) => s.score >= threshold).slice(0, normSubjectHint ? 2 : 3);
  const inferredSem =
    row.semesterHint && normalizeSemesterNumber(row.semesterHint) <= 6
      ? formatSemesterLabel(row.semesterHint)
      : picked[0]?.program.semester || row.semesterHint || '1° Semestre';

  return {
    programIds: picked.map((s) => s.program.id),
    reason: picked[0].reasons.join(' · ') || 'Coincidencia por perfil',
    inferredSemester: inferredSem,
  };
}

/**
 * Sorts rows neatly as requested:
 * 1) Docentes first (ordered by Nombre -> Perfil -> Semestre -> Materia)
 * 2) Personal administrativo / asesor / admin afterwards
 */
export function sortStaffImportRows(
  rows: ParsedStaffRow[],
  programs: AcademicProgram[]
): ParsedStaffRow[] {
  const progMap = new Map(programs.map((p) => [p.id, p]));
  const roleOrder: Record<ImportedStaffRole, number> = {
    docente: 0,
    admin: 1,
    secretaria: 2,
    asesor: 3,
  };

  return [...rows].sort((a, b) => {
    if (roleOrder[a.role] !== roleOrder[b.role]) {
      return roleOrder[a.role] - roleOrder[b.role];
    }
    const nameCmp = a.fullName.localeCompare(b.fullName, 'es');
    if (a.role === 'docente') {
      const profCmp = (a.profile || 'zzz').localeCompare(b.profile || 'zzz', 'es');
      if (profCmp !== 0) return profCmp;
      const pA = a.matchedProgramIds[0] ? progMap.get(a.matchedProgramIds[0]) : undefined;
      const pB = b.matchedProgramIds[0] ? progMap.get(b.matchedProgramIds[0]) : undefined;
      const semA = normalizeSemesterNumber(a.semesterHint || pA?.semester || '');
      const semB = normalizeSemesterNumber(b.semesterHint || pB?.semester || '');
      if (semA !== semB) return semA - semB;
      if (nameCmp !== 0) return nameCmp;
      return (pA?.subject || a.subjectHint).localeCompare(pB?.subject || b.subjectHint, 'es');
    }
    return nameCmp;
  });
}

function findColumnValue(record: Record<string, unknown>, patterns: RegExp[]): string {
  for (const [key, value] of Object.entries(record)) {
    const normKey = stripAccents(key);
    if (patterns.some((p) => p.test(normKey))) {
      const str = String(value ?? '').trim();
      if (str) return str;
    }
  }
  return '';
}

function parseFreeTextStaffLines(text: string): Record<string, string>[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*•\d.)]+\s*/, '').trim())
    .filter((l) => l.length >= 4);

  const records: Record<string, string>[] = [];
  for (const line of lines) {
    // Skip obvious header lines
    const norm = stripAccents(line);
    if (/^(nombre|lista de maestros|personal|plantilla|docentes|folio)\b/.test(norm) && !line.includes('@') && !/[|,;\t]/.test(line)) {
      continue;
    }

    const emailMatch = line.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    const phoneMatch = line.match(/(?:\+?52\s*)?(?:\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}|\d{10})/);
    const semMatch = line.match(/([1-6](?:°|º|er|do|ro|to|vo|mo)?\s*sem(?:estre)?|sem(?:estre)?\s*[1-6]|(?:primer|segundo|tercer|cuarto|quinto|sexto)\s*sem(?:estre)?)/i);
    const groupMatch = line.match(/(?:grupo|gpo\.?)\s*[:\-]?\s*([A-Za-z0-9°º\s-]{1,20})/i);

    let name = '';
    let profile = '';
    let role = '';
    let subject = '';
    let campus = '';

    const parts = line
      .split(/\s*[|;\t]+\s*|\s+-\s+|\s*,\s*/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 2) {
      name = parts[0]
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '')
        .replace(/(?:\+?52\s*)?\d{10}/g, '')
        .trim();

      for (let i = 1; i < parts.length; i++) {
        const part = parts[i];
        const pn = stripAccents(part);
        if (part.includes('@') || /^(?:\+?52\s*)?\d{10}$/.test(part.replace(/[\s().-]/g, ''))) continue;
        if (/(saltillo|ramos|arizpe|ambos)/.test(pn) && !campus) {
          campus = part;
        } else if (/(admin|director|secretaria|asesor|promotor|control escolar|cajera|administrativo|docente|maestro|profesor)/.test(pn) && !role) {
          role = part;
        } else if (/sem(?:estre)?/.test(pn)) {
          continue;
        } else if (!profile && inferProfileFromRowText(part)) {
          profile = inferProfileFromRowText(part);
        } else if (!profile && part.length <= 50) {
          profile = part;
        } else if (!subject && part.length <= 80) {
          subject = part;
        }
      }
    } else {
      let leftover = line;
      if (emailMatch) leftover = leftover.replace(emailMatch[0], '');
      if (phoneMatch) leftover = leftover.replace(phoneMatch[0], '');
      if (semMatch) leftover = leftover.replace(semMatch[0], '');
      const inferredProf = inferProfileFromRowText(leftover);
      if (inferredProf) profile = inferredProf;
      name = leftover.replace(/\s{2,}/g, ' ').replace(/[.,;:]+$/, '').trim();
    }

    if (name.length < 2) continue;

    records.push({
      Nombre: name,
      Correo: emailMatch?.[0] || '',
      Telefono: phoneMatch?.[0] || '',
      Perfil: profile,
      Rol: role,
      Plantel: campus,
      Semestre: semMatch?.[0] || '',
      Grupo: groupMatch?.[1]?.trim() || '',
      Materia: subject,
      rawLine: line,
    });
  }

  return records;
}

export async function parseStaffImportFile(
  file: File,
  programs: AcademicProgram[],
  defaultCampus: AcademicCampusScope,
  existingTeachers: Array<{ uid: string; email: string; fullName: string }>
): Promise<ParsedStaffRow[]> {
  const nameLower = file.name.toLowerCase();
  let records: Array<Record<string, unknown>> = [];

  if (nameLower.endsWith('.xlsx') || nameLower.endsWith('.xls') || nameLower.endsWith('.csv')) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('El archivo no contiene hojas con datos.');
    }
    const sheet = workbook.Sheets[firstSheetName];
    const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
    });
    if (jsonRows.length > 0) {
      records = jsonRows;
    } else {
      // Fallback: raw array-of-arrays (no header row)
      const aoa = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
      const text = aoa
        .filter((r) => Array.isArray(r) && r.some((c) => String(c || '').trim()))
        .map((r) => r.map((c) => String(c ?? '').trim()).filter(Boolean).join(' | '))
        .join('\n');
      records = parseFreeTextStaffLines(text);
    }
  } else {
    const extracted = await extractTextFromAcademicFile(file);
    records = parseFreeTextStaffLines(extracted.text);
  }

  if (records.length === 0) {
    throw new Error(
      'No se detectaron registros de maestros o personal en el archivo. Usa Excel, CSV, TXT, Word o PDF con nombre, perfil y correo.'
    );
  }

  const existingByEmail = new Map(
    existingTeachers.map((t) => [t.email.trim().toLowerCase(), t])
  );
  const existingByName = new Map(
    existingTeachers.map((t) => [stripAccents(t.fullName), t])
  );

  const parsed: ParsedStaffRow[] = [];

  for (const rec of records) {
    const fullName = findColumnValue(rec, [
      /^nombre/, /nombre\s*completo/, /docente/, /maestro/, /profesor/, /empleado/, /personal/, /persona/, /^name$/,
    ]);
    if (!fullName || fullName.length < 2) continue;

    const email = findColumnValue(rec, [/correo/, /email/, /e-mail/, /mail/]).toLowerCase();
    const phone = findColumnValue(rec, [/tel/, /cel/, /whats/, /movil/, /phone/]);
    const rawRole = findColumnValue(rec, [/^rol$/, /puesto/, /cargo/, /tipo/, /funcion/, /categoria/]);
    const rawProfile = findColumnValue(rec, [
      /perfil/, /area/, /especialidad/, /academia/, /disciplina/, /carrera/, /licenciatura/, /campo/, /rama/,
    ]);
    const rawCampus = findColumnValue(rec, [/plantel/, /campus/, /sede/, /escuela/, /sucursal/]);
    const rawSemester = findColumnValue(rec, [/semestre/, /sem\b/, /grado/, /nivel/]);
    const rawGroup = findColumnValue(rec, [/grupo/, /gpo/, /salon/, /seccion/]);
    const rawSubject = findColumnValue(rec, [/materia/, /asignatura/, /curso/, /clase/, /modulo/]);
    const rawDays = findColumnValue(rec, [/dias/, /horario/, /frecuencia/]);
    const rawWeekly = findColumnValue(rec, [/clases.*sem/, /sesiones/, /frecuencia/, /horas.*sem/]);
    const rawUsername = findColumnValue(rec, [/usuario/, /user/, /login/]);
    const rawPassword = findColumnValue(rec, [/contra/, /pass/, /clave/, /nip/]);

    const normalizedProfile = normalizeProfileLabel(
      rawProfile || inferProfileFromRowText(`${rawSubject} ${String(rec.rawLine || '')}`)
    );
    const role = detectRoleFromText(rawRole, Boolean(normalizedProfile || rawSubject || rawSemester));
    const campus = normalizeCampusFromText(rawCampus, defaultCampus);

    const existing =
      (email && existingByEmail.get(email)) || existingByName.get(stripAccents(fullName));

    const baseRow: ParsedStaffRow = {
      id: makeRowId(),
      selected: true,
      fullName: fullName.slice(0, 120),
      username: rawUsername ? rawUsername.slice(0, 32) : buildUsernameFromNameOrEmail(fullName, email),
      email,
      phone,
      password: rawPassword && rawPassword.length >= 6 ? rawPassword.slice(0, 40) : generateTempPassword(fullName),
      role,
      campus,
      profile: normalizedProfile,
      semesterHint: rawSemester ? formatSemesterLabel(rawSemester) : '',
      groupName: rawGroup || (role === 'docente' ? '1° Único' : ''),
      subjectHint: rawSubject,
      scheduleDays: parseScheduleDays(rawDays),
      expectedWeeklyClasses: Math.max(1, Math.min(30, Number.parseInt(rawWeekly, 10) || 3)),
      matchedProgramIds: [],
      matchReason: '',
      existingTeacherUid: existing?.uid,
      rawLine: typeof rec.rawLine === 'string' ? rec.rawLine : undefined,
    };

    const match = matchProgramsForTeacher(baseRow, programs);
    baseRow.matchedProgramIds = match.programIds;
    baseRow.matchReason = match.reason;
    if (!baseRow.semesterHint && role === 'docente' && match.inferredSemester) {
      baseRow.semesterHint = match.inferredSemester;
    }
    if (role === 'docente' && !rawGroup && baseRow.semesterHint) {
      const semNum = normalizeSemesterNumber(baseRow.semesterHint);
      if (semNum >= 1 && semNum <= 6) {
        baseRow.groupName = `${semNum}° Grupo A`;
      }
    }

    parsed.push(baseRow);
  }

  return sortStaffImportRows(parsed, programs);
}

export function downloadStaffImportTemplate(defaultCampus: CampusId): void {
  const campusLabel = defaultCampus === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo';
  const rows = [
    {
      Nombre: 'Prof. Juan Pérez López',
      Perfil: 'Ciencias Sociales',
      Rol: 'Docente',
      Plantel: campusLabel,
      Semestre: '1° Semestre',
      Grupo: '1° Matutino A',
      Materia: '',
      Correo: 'juan.perez@cbds.edu.mx',
      Telefono: '8441234567',
      Dias: 'Lun, Mié, Vie',
      ClasesSemana: 3,
      Contrasena: '',
    },
    {
      Nombre: 'Mtra. Laura Gómez Ruiz',
      Perfil: 'Inglés',
      Rol: 'Docente',
      Plantel: campusLabel,
      Semestre: '2° Semestre',
      Grupo: '2° Matutino A',
      Materia: '',
      Correo: 'laura.gomez@cbds.edu.mx',
      Telefono: '8442345678',
      Dias: 'Mar, Jue',
      ClasesSemana: 2,
      Contrasena: '',
    },
    {
      Nombre: 'Ing. Carlos Torres Mendoza',
      Perfil: 'Matemáticas',
      Rol: 'Docente',
      Plantel: 'Ambos',
      Semestre: '3° Semestre',
      Grupo: '3° Vespertino B',
      Materia: '',
      Correo: 'carlos.torres@cbds.edu.mx',
      Telefono: '8443456789',
      Dias: 'Lun, Mar, Mié, Jue',
      ClasesSemana: 4,
      Contrasena: '',
    },
    {
      Nombre: 'Lic. Ana Sofía Herrera',
      Perfil: 'Control Escolar',
      Rol: 'Secretaria',
      Plantel: campusLabel,
      Semestre: '',
      Grupo: '',
      Materia: '',
      Correo: 'ana.herrera@cbds.edu.mx',
      Telefono: '8444567890',
      Dias: '',
      ClasesSemana: '',
      Contrasena: '',
    },
    {
      Nombre: 'Lic. Roberto Díaz Vega',
      Perfil: 'Inscripciones y Promoción',
      Rol: 'Asesor',
      Plantel: 'Ambos',
      Semestre: '',
      Grupo: '',
      Materia: '',
      Correo: 'roberto.diaz@cbds.edu.mx',
      Telefono: '8445678901',
      Dias: '',
      ClasesSemana: '',
      Contrasena: '',
    },
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 28 }, { wch: 24 }, { wch: 13 }, { wch: 14 }, { wch: 14 }, { wch: 16 },
    { wch: 24 }, { wch: 28 }, { wch: 14 }, { wch: 18 }, { wch: 13 }, { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Maestros y Personal');
  XLSX.writeFile(wb, 'Plantilla_Maestros_y_Personal.xlsx');
}

export function exportImportedCredentialsExcel(rows: ImportedCredentialRow[]): void {
  const wb = XLSX.utils.book_new();
  const sheetRows = rows.map((r) => ({
    Nombre: r.fullName,
    Rol: r.role,
    Perfil: r.profile,
    Plantel: r.campus,
    Correo: r.email,
    Usuario: r.username,
    'Contraseña inicial': r.password,
    'Materias asignadas': r.assignedSubjects,
    Resultado: r.status,
  }));
  const ws = XLSX.utils.json_to_sheet(sheetRows);
  ws['!cols'] = [
    { wch: 28 }, { wch: 12 }, { wch: 22 }, { wch: 14 },
    { wch: 28 }, { wch: 18 }, { wch: 18 }, { wch: 36 }, { wch: 24 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Accesos Importados');
  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Accesos_Personal_Importado_${today}.xlsx`);
}
