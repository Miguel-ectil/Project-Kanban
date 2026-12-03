// Funções puras de leitura/cálculo sobre tarefas. Sem acesso a API, rede ou storage,
// para que continuem válidas quando o backend for reformulado: basta adaptar os
// campos em `Task` / `getTaskDateKey`.
import type { DemoTask } from '@/lib/demoTasks';

export type Task = DemoTask;
export type TaskStatus = Task['status'];

export const STATUS_ORDER: TaskStatus[] = ['pendente', 'fazendo', 'aprovacao', 'finalizado'];

// Nomes iguais aos das colunas do Kanban.
export const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  pendente: { label: 'Fazer', color: '#6B7280' },
  fazendo: { label: 'Fazendo', color: '#3B82F6' },
  aprovacao: { label: 'Aprovação', color: '#F59E0B' },
  finalizado: { label: 'Feito', color: '#2BA700' },
};

export const PRIORITY_ORDER = ['HIGH', 'MEDIUM', 'LOW'] as const;
export const PRIORITY_META: Record<string, { label: string; color: string }> = {
  HIGH: { label: 'High', color: '#EF4444' },
  MEDIUM: { label: 'Medium', color: '#F97316' },
  LOW: { label: 'Low', color: '#2BA700' },
};

const pad = (n: number) => String(n).padStart(2, '0');

export const toDateKey = (year: number, monthIndex: number, day: number) =>
  `${year}-${pad(monthIndex + 1)}-${pad(day)}`;

export const todayKey = (now: Date = new Date()) =>
  toDateKey(now.getFullYear(), now.getMonth(), now.getDate());

// Retorna 'YYYY-MM-DD' se `final_date` for uma data real; caso contrário null
// (ex.: o texto "Finalizado" usado em tarefas concluídas). Nunca inventa datas.
export const getTaskDateKey = (task: Pick<Task, 'final_date'>): string | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(task.final_date ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(y, mo - 1, d);
  if (check.getFullYear() !== y || check.getMonth() !== mo - 1 || check.getDate() !== d) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
};

export const formatDateKey = (key: string) => {
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
};

export const countByStatus = (tasks: Task[]): Record<TaskStatus, number> => {
  const counts: Record<TaskStatus, number> = { pendente: 0, fazendo: 0, aprovacao: 0, finalizado: 0 };
  tasks.forEach((t) => {
    if (t.status in counts) counts[t.status] += 1;
  });
  return counts;
};

export const countByPriority = (tasks: Task[]): Record<string, number> => {
  const counts: Record<string, number> = {};
  tasks.forEach((t) => {
    const p = String(t.priority ?? '').toUpperCase();
    if (p) counts[p] = (counts[p] || 0) + 1;
  });
  return counts;
};

export const isTaskOverdue = (task: Task, today: string = todayKey()): boolean => {
  if (task.status === 'finalizado') return false;
  const key = getTaskDateKey(task);
  return key !== null && key < today;
};

// Dias entre duas chaves 'YYYY-MM-DD' (b - a).
export const daysBetween = (a: string, b: string): number => {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
};

// Tarefas não concluídas com prazo anterior a hoje, das mais antigas para as mais recentes.
export const getOverdueTasks = (tasks: Task[], today: string = todayKey()): Task[] =>
  tasks
    .filter((t) => isTaskOverdue(t, today))
    .sort((a, b) => (getTaskDateKey(a)! < getTaskDateKey(b)! ? -1 : 1));

export const groupTasksByDate = (tasks: Task[]) => {
  const byDate: Record<string, Task[]> = {};
  const undated: Task[] = [];
  tasks.forEach((t) => {
    const key = getTaskDateKey(t);
    if (key) (byDate[key] ||= []).push(t);
    else undated.push(t);
  });
  return { byDate, undated };
};

export const getOverview = (tasks: Task[], today: string = todayKey()) => {
  const byStatus = countByStatus(tasks);
  return {
    total: tasks.length,
    byStatus,
    byPriority: countByPriority(tasks),
    overdue: getOverdueTasks(tasks, today),
  };
};
