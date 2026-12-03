// Armazenamento local do modo demonstração.
// Nada aqui toca o backend: os dados vivem somente no localStorage do navegador.

export type DemoTask = {
  id: string;
  title: string;
  description: string;
  final_date: string;
  priority: string;
  status: 'pendente' | 'fazendo' | 'aprovacao' | 'finalizado';
};

export const DEMO_STORAGE_KEY = 'kanban:demo-tasks:v1';
export const DEMO_CHANGED_EVENT = 'kanban:demo-changed';

const STATUSES = ['pendente', 'fazendo', 'aprovacao', 'finalizado'];

const daysFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const buildSeed = (): DemoTask[] => [
  { id: 'demo-1', title: 'Definir escopo do projeto', description: 'Listar entregas principais e prioridades com a equipe.', final_date: daysFromNow(5), priority: 'HIGH', status: 'pendente' },
  { id: 'demo-2', title: 'Revisar textos da landing page', description: 'Conferir ortografia e tom de voz dos textos.', final_date: daysFromNow(9), priority: 'LOW', status: 'pendente' },
  { id: 'demo-3', title: 'Criar protótipo da tela inicial', description: 'Montar o protótipo navegável para validação.', final_date: daysFromNow(3), priority: 'MEDIUM', status: 'fazendo' },
  { id: 'demo-4', title: 'Configurar ambiente de testes', description: 'Preparar o ambiente para homologação.', final_date: daysFromNow(2), priority: 'HIGH', status: 'fazendo' },
  { id: 'demo-5', title: 'Documentar fluxo de cadastro', description: 'Escrever o passo a passo para novos usuários.', final_date: daysFromNow(4), priority: 'MEDIUM', status: 'aprovacao' },
  { id: 'demo-6', title: 'Ajustar identidade visual', description: 'Aplicar paleta de cores e tipografia definidas.', final_date: 'Finalizado', priority: 'LOW', status: 'finalizado' },
  { id: 'demo-7', title: 'Levantar requisitos iniciais', description: 'Reunião de alinhamento concluída e registrada.', final_date: 'Finalizado', priority: 'MEDIUM', status: 'finalizado' },
];

const isValidTask = (t: any): t is DemoTask =>
  t && typeof t === 'object' &&
  (typeof t.id === 'string' || typeof t.id === 'number') &&
  typeof t.title === 'string' &&
  STATUSES.includes(t.status);

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage;

export const saveDemoTasks = (tasks: DemoTask[]) => {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // storage cheio/bloqueado: o quadro continua funcionando nesta sessão
  }
  window.dispatchEvent(new Event(DEMO_CHANGED_EVENT));
};

// Lê as tarefas locais; se não existirem (ou estiverem corrompidas), semeia os exemplos.
export const loadDemoTasks = (): DemoTask[] => {
  if (!canUseStorage()) return buildSeed();
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every(isValidTask)) return parsed;
    }
  } catch {
    // cai no seed
  }
  const seed = buildSeed();
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
  } catch {}
  return seed;
};

export const createDemoTask = (data: Pick<DemoTask, 'title' | 'description' | 'final_date' | 'priority'>) => {
  const id = `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  saveDemoTasks([...loadDemoTasks(), { ...data, id, status: 'pendente' }]);
};

export const updateDemoTask = (id: string, changes: Partial<Omit<DemoTask, 'id'>>) => {
  saveDemoTasks(loadDemoTasks().map((t) => (String(t.id) === String(id) ? { ...t, ...changes } : t)));
};

export const deleteDemoTask = (id: string) => {
  saveDemoTasks(loadDemoTasks().filter((t) => String(t.id) !== String(id)));
};

// Valida a resposta do backend: precisa ser uma lista de tarefas bem formadas.
export const isValidTaskList = (data: unknown): data is any[] =>
  Array.isArray(data) && data.every(isValidTask);
