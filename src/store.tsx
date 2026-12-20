import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { DB, Habit, Lang, Project, Review, ReviewTemplate, StickyNote, Tag } from './types';
import { createDefaultDB, DEFAULT_PROJECT_ID, loadDB, saveDB } from './storage';
import { saveRushPlan } from './rush';
import { today } from './utils/date';
import { makeT } from './i18n';
import type { T } from './i18n';

export function uid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export type HabitInput = Omit<Habit, 'id' | 'createdAt'>;
export type ProjectInput = Pick<Project, 'name' | 'emoji' | 'color'>;
export type TagInput = Pick<Tag, 'name' | 'color'>;
export type NoteInput = Pick<StickyNote, 'text' | 'color' | 'remind' | 'habitId'>;
export type ReviewTemplateInput = Omit<ReviewTemplate, 'id' | 'createdAt' | 'builtin'>;
export type ReviewInput = Omit<Review, 'id' | 'createdAt'>;

type Action =
  | { type: 'addProject'; project: Project }
  | { type: 'updateProject'; id: string; patch: Partial<ProjectInput> }
  | { type: 'deleteProject'; id: string }
  | { type: 'addTag'; tag: Tag }
  | { type: 'updateTag'; id: string; patch: Partial<TagInput> }
  | { type: 'deleteTag'; id: string }
  | { type: 'addHabit'; habit: Habit }
  | { type: 'updateHabit'; id: string; patch: Partial<HabitInput> }
  | { type: 'deleteHabit'; id: string }
  | { type: 'setRecord'; habitId: string; date: string; value: number; note?: string }
  | { type: 'removeRecord'; habitId: string; date: string }
  | { type: 'setNotesEnabled'; enabled: boolean }
  | { type: 'setRushEnabled'; enabled: boolean }
  | { type: 'addNote'; note: StickyNote }
  | { type: 'updateNote'; id: string; patch: Partial<NoteInput> }
  | { type: 'deleteNote'; id: string }
  | { type: 'viewNote'; id: string; date: string }
  | { type: 'addReviewTemplate'; template: ReviewTemplate }
  | { type: 'updateReviewTemplate'; id: string; patch: Partial<ReviewTemplateInput> }
  | { type: 'deleteReviewTemplate'; id: string }
  | { type: 'addReview'; review: Review }
  | { type: 'deleteReview'; id: string }
  | { type: 'setActiveProject'; id: string | null }
  | { type: 'setLang'; lang: Lang }
  | { type: 'importDB'; db: DB }
  | { type: 'clearAll' };

function reducer(db: DB, action: Action): DB {
  switch (action.type) {
    case 'addProject':
      return {
        ...db,
        projects: [...db.projects, action.project],
        activeProjectId: action.project.id,
      };
    case 'updateProject':
      return {
        ...db,
        projects: db.projects.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)),
      };
    case 'deleteProject': {
      const project = db.projects.find((p) => p.id === action.id);
      if (!project || project.builtin) return db;
      const habitIds = new Set(db.habits.filter((h) => h.projectId === action.id).map((h) => h.id));
      const records = { ...db.records };
      for (const id of habitIds) delete records[id];
      const remaining = db.projects.filter((p) => p.id !== action.id);
      const fallback =
        remaining.find((p) => p.builtin)?.id ?? remaining[0]?.id ?? DEFAULT_PROJECT_ID;
      return {
        ...db,
        projects: remaining,
        tags: db.tags.filter((t) => t.projectId !== action.id),
        habits: db.habits.filter((h) => h.projectId !== action.id),
        records,
        notes: db.notes.map((n) =>
          n.habitId && habitIds.has(n.habitId) ? { ...n, habitId: undefined } : n,
        ),
        reviews: db.reviews.filter((r) => r.projectId !== action.id),
        activeProjectId: db.activeProjectId === action.id ? fallback : db.activeProjectId,
      };
    }
    case 'addTag':
      return { ...db, tags: [...db.tags, action.tag] };
    case 'updateTag':
      return {
        ...db,
        tags: db.tags.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)),
      };
    case 'deleteTag': {
      return {
        ...db,
        tags: db.tags.filter((t) => t.id !== action.id),
        habits: db.habits.map((h) =>
          h.tagIds.includes(action.id)
            ? { ...h, tagIds: h.tagIds.filter((id) => id !== action.id) }
            : h,
        ),
      };
    }
    case 'addHabit':
      return {
        ...db,
        habits: [...db.habits, action.habit],
        records: { ...db.records, [action.habit.id]: {} },
      };
    case 'updateHabit':
      return {
        ...db,
        habits: db.habits.map((h) => (h.id === action.id ? { ...h, ...action.patch } : h)),
      };
    case 'deleteHabit': {
      const records = { ...db.records };
      delete records[action.id];
      return {
        ...db,
        habits: db.habits.filter((h) => h.id !== action.id),
        records,
        notes: db.notes.map((n) => (n.habitId === action.id ? { ...n, habitId: undefined } : n)),
      };
    }
    case 'setRecord': {
      const days = { ...(db.records[action.habitId] ?? {}) };
      if (action.value <= 0 && !action.note) {
        delete days[action.date];
      } else {
        days[action.date] = { value: action.value, note: action.note || undefined, updatedAt: Date.now() };
      }
      return { ...db, records: { ...db.records, [action.habitId]: days } };
    }
    case 'removeRecord': {
      const days = { ...(db.records[action.habitId] ?? {}) };
      delete days[action.date];
      return { ...db, records: { ...db.records, [action.habitId]: days } };
    }
    case 'setNotesEnabled':
      return { ...db, notesEnabled: action.enabled };
    case 'setRushEnabled':
      return { ...db, rushEnabled: action.enabled };
    case 'addNote':
      return { ...db, notes: [...db.notes, action.note] };
    case 'updateNote':
      return {
        ...db,
        notes: db.notes.map((n) =>
          n.id === action.id ? { ...n, ...action.patch, updatedAt: Date.now() } : n,
        ),
      };
    case 'deleteNote':
      return { ...db, notes: db.notes.filter((n) => n.id !== action.id) };
    case 'viewNote':
      return {
        ...db,
        notes: db.notes.map((n) => (n.id === action.id ? { ...n, lastViewedDate: action.date } : n)),
      };
    case 'addReviewTemplate':
      return { ...db, reviewTemplates: [...db.reviewTemplates, action.template] };
    case 'updateReviewTemplate':
      return {
        ...db,
        reviewTemplates: db.reviewTemplates.map((tpl) =>
          tpl.id === action.id ? { ...tpl, ...action.patch } : tpl,
        ),
      };
    case 'deleteReviewTemplate':
      return { ...db, reviewTemplates: db.reviewTemplates.filter((tpl) => tpl.id !== action.id) };
    case 'addReview':
      return { ...db, reviews: [...db.reviews, action.review] };
    case 'deleteReview':
      return { ...db, reviews: db.reviews.filter((r) => r.id !== action.id) };
    case 'setActiveProject':
      return { ...db, activeProjectId: action.id };
    case 'setLang':
      return { ...db, lang: action.lang };
    case 'importDB':
      return action.db;
    case 'clearAll':
      return { ...createDefaultDB(db.lang), lang: db.lang };
  }
}

export interface StoreValue {
  db: DB;
  lang: Lang;
  t: T;
  activeProjectId: string | null;
  activeProject: Project | null;
  setActiveProject: (id: string | null) => void;
  setLang: (lang: Lang) => void;
  addProject: (input: ProjectInput) => Project;
  updateProject: (id: string, patch: Partial<ProjectInput>) => void;
  deleteProject: (id: string) => void;
  addTag: (projectId: string, input: TagInput) => Tag;
  updateTag: (id: string, patch: Partial<TagInput>) => void;
  deleteTag: (id: string) => void;
  addHabit: (input: HabitInput) => Habit;
  updateHabit: (id: string, patch: Partial<HabitInput>) => void;
  deleteHabit: (id: string) => void;
  setRecord: (habitId: string, date: string, value: number, note?: string) => void;
  removeRecord: (habitId: string, date: string) => void;
  setNotesEnabled: (enabled: boolean) => void;
  setRushEnabled: (enabled: boolean) => void;
  addNote: (input: NoteInput) => StickyNote;
  updateNote: (id: string, patch: Partial<NoteInput>) => void;
  deleteNote: (id: string) => void;
  markNoteViewed: (id: string) => void;
  addReviewTemplate: (input: ReviewTemplateInput) => ReviewTemplate;
  updateReviewTemplate: (id: string, patch: Partial<ReviewTemplateInput>) => void;
  deleteReviewTemplate: (id: string) => void;
  addReview: (input: ReviewInput) => Review;
  deleteReview: (id: string) => void;
  importDB: (db: DB) => void;
  clearAll: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({
  children,
  initialDB,
}: {
  children: ReactNode;
  initialDB?: DB;
}) {
  const [db, dispatch] = useReducer(reducer, initialDB, (init) => init ?? loadDB());

  useEffect(() => {
    saveDB(db);
  }, [db]);

  const value = useMemo<StoreValue>(() => {
    const t = makeT(db.lang);
    return {
      db,
      lang: db.lang,
      t,
      activeProjectId: db.activeProjectId,
      activeProject: db.projects.find((p) => p.id === db.activeProjectId) ?? null,
      setActiveProject: (id) => dispatch({ type: 'setActiveProject', id }),
      setLang: (lang) => dispatch({ type: 'setLang', lang }),
      addProject: (input) => {
        const project: Project = { ...input, id: uid(), createdAt: today() };
        dispatch({ type: 'addProject', project });
        return project;
      },
      updateProject: (id, patch) => dispatch({ type: 'updateProject', id, patch }),
      deleteProject: (id) => dispatch({ type: 'deleteProject', id }),
      addTag: (projectId, input) => {
        const tag: Tag = { id: uid(), projectId, name: input.name, color: input.color };
        dispatch({ type: 'addTag', tag });
        return tag;
      },
      updateTag: (id, patch) => dispatch({ type: 'updateTag', id, patch }),
      deleteTag: (id) => dispatch({ type: 'deleteTag', id }),
      addHabit: (input) => {
        const habit: Habit = { ...input, id: uid(), createdAt: today() };
        dispatch({ type: 'addHabit', habit });
        return habit;
      },
      updateHabit: (id, patch) => dispatch({ type: 'updateHabit', id, patch }),
      deleteHabit: (id) => dispatch({ type: 'deleteHabit', id }),
      setRecord: (habitId, date, value, note) =>
        dispatch({ type: 'setRecord', habitId, date, value, note }),
      removeRecord: (habitId, date) => dispatch({ type: 'removeRecord', habitId, date }),
      setNotesEnabled: (enabled) => dispatch({ type: 'setNotesEnabled', enabled }),
      setRushEnabled: (enabled) => dispatch({ type: 'setRushEnabled', enabled }),
      addNote: (input) => {
        const note: StickyNote = {
          ...input,
          id: uid(),
          createdAt: today(),
          updatedAt: Date.now(),
        };
        dispatch({ type: 'addNote', note });
        return note;
      },
      updateNote: (id, patch) => dispatch({ type: 'updateNote', id, patch }),
      deleteNote: (id) => dispatch({ type: 'deleteNote', id }),
      markNoteViewed: (id) => dispatch({ type: 'viewNote', id, date: today() }),
      addReviewTemplate: (input) => {
        const template: ReviewTemplate = { ...input, id: uid(), createdAt: today(), builtin: false };
        dispatch({ type: 'addReviewTemplate', template });
        return template;
      },
      updateReviewTemplate: (id, patch) =>
        dispatch({ type: 'updateReviewTemplate', id, patch }),
      deleteReviewTemplate: (id) => dispatch({ type: 'deleteReviewTemplate', id }),
      addReview: (input) => {
        const review: Review = { ...input, id: uid(), createdAt: Date.now() };
        dispatch({ type: 'addReview', review });
        return review;
      },
      deleteReview: (id) => dispatch({ type: 'deleteReview', id }),
      importDB: (next) => dispatch({ type: 'importDB', db: next }),
      clearAll: () => {
        saveRushPlan(null);
        dispatch({ type: 'clearAll' });
      },
    };
  }, [db]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore 必须在 StoreProvider 内使用');
  return ctx;
}
