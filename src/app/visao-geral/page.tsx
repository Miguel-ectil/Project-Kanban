'use client';
import React, { useMemo, useState } from 'react';
import { BiListUl, BiTimeFive, BiLoaderCircle, BiShieldAlt2, BiCheckCircle, BiErrorCircle } from 'react-icons/bi';
import { useTasks } from '@/context/TasksContext';
import TaskDetailsModal from '@/components/TaskDetailsModal';
import {
  PRIORITY_META, PRIORITY_ORDER, STATUS_META, STATUS_ORDER, TaskStatus,
  daysBetween, formatDateKey, getOverview, getTaskDateKey, todayKey,
} from '@/lib/taskStats';

const STATUS_ICON: Record<TaskStatus, React.ReactNode> = {
  pendente: <BiTimeFive size={22} />,
  fazendo: <BiLoaderCircle size={22} />,
  aprovacao: <BiShieldAlt2 size={22} />,
  finalizado: <BiCheckCircle size={22} />,
};
const STATUS_CARD_LABEL: Record<TaskStatus, string> = {
  pendente: 'Pendentes',
  fazendo: 'Em andamento',
  aprovacao: 'Aguardando aprovação',
  finalizado: 'Concluídas',
};

const cardBase =
  'rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1e1d2b] shadow-sm';

const KpiCard = ({ label, value, percent, color, icon }: { label: string; value: number; percent: number; color: string; icon: React.ReactNode }) => (
  <div className={`${cardBase} p-4`}>
    <div className="flex items-start justify-between">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}26`, color }}>
        {icon}
      </span>
      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{percent}%</span>
    </div>
    <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-gray-50">{value}</p>
    <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
    <div className="mt-3 h-1.5 rounded-full bg-gray-200 dark:bg-white/10">
      <div className="h-1.5 rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
    </div>
  </div>
);

const Donut = ({ counts, total }: { counts: Record<TaskStatus, number>; total: number }) => {
  let acc = 0;
  return (
    <div className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" role="img" aria-label="Distribuição de tarefas por status">
        <circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="5" className="stroke-gray-200 dark:stroke-white/10" />
        {STATUS_ORDER.map((s) => {
          const p = (counts[s] / total) * 100;
          const el = p > 0 && (
            <circle
              key={s}
              cx="21" cy="21" r="15.915" fill="none" strokeWidth="5"
              stroke={STATUS_META[s].color}
              strokeDasharray={`${p} ${100 - p}`}
              strokeDashoffset={-acc}
            />
          );
          acc += p;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-900 dark:text-gray-50">{total}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">tarefas</span>
      </div>
    </div>
  );
};

export default function OverviewPage() {
  const { tasks, loading } = useTasks();
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const today = todayKey();
  const { total, byStatus, byPriority, overdue } = useMemo(() => getOverview(tasks, today), [tasks, today]);
  const openTask = tasks.find((t) => String(t.id) === openTaskId);
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  return (
    <div className="flex min-h-screen flex-col items-stretch justify-start py-24 w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#48409E] dark:text-[#BFB9FF]">Visão geral</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">Resumo das tarefas do quadro.</p>
      </div>

      {loading ? (
        <div className="grid gap-4 grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-gray-300 dark:bg-[#2c2b42] animate-pulse rounded-xl h-36" />
          ))}
        </div>
      ) : total === 0 ? (
        <p className={`${cardBase} px-4 py-3 text-sm text-gray-700 dark:text-gray-300`}>
          Nenhuma tarefa encontrada. Cadastre uma tarefa pelo botão &quot;+ Novo Card&quot; para ver os indicadores.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 grid-cols-2 xl:grid-cols-5">
            <div className="col-span-2 xl:col-span-1 rounded-xl bg-gradient-to-br from-[#48409E] to-[#6a5fd1] p-4 text-white shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                <BiListUl size={22} />
              </span>
              <p className="mt-3 text-4xl font-bold">{total}</p>
              <p className="text-sm text-white/85">Total de tarefas</p>
              <p className="mt-3 text-xs text-white/85">{byStatus.finalizado} de {total} concluídas</p>
            </div>
            {STATUS_ORDER.map((s) => (
              <KpiCard
                key={s}
                label={STATUS_CARD_LABEL[s]}
                value={byStatus[s]}
                percent={pct(byStatus[s])}
                color={STATUS_META[s].color}
                icon={STATUS_ICON[s]}
              />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className={`${cardBase} p-5`}>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">Distribuição por status</h2>
              <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
                <Donut counts={byStatus} total={total} />
                <ul className="w-full space-y-3">
                  {STATUS_ORDER.map((s) => (
                    <li key={s} className="flex items-center gap-3 text-sm">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: STATUS_META[s].color }} />
                      <span className="text-gray-700 dark:text-gray-300">{STATUS_META[s].label}</span>
                      <span className="ml-auto font-semibold text-gray-900 dark:text-gray-50">{byStatus[s]}</span>
                      <span className="w-10 text-right text-gray-500 dark:text-gray-400">{pct(byStatus[s])}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className={`${cardBase} p-5`}>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">Distribuição por prioridade</h2>
              <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
                {PRIORITY_ORDER.map((p) => (
                  <div key={p} style={{ width: `${pct(byPriority[p] || 0)}%`, backgroundColor: PRIORITY_META[p].color }} />
                ))}
              </div>
              <ul className="mt-6 space-y-5">
                {PRIORITY_ORDER.map((p) => {
                  const n = byPriority[p] || 0;
                  return (
                    <li key={p}>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: PRIORITY_META[p].color }} />
                        <span className="text-gray-700 dark:text-gray-300">{PRIORITY_META[p].label}</span>
                        <span className="ml-auto font-semibold text-gray-900 dark:text-gray-50">{n}</span>
                        <span className="w-10 text-right text-gray-500 dark:text-gray-400">{pct(n)}%</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-white/10">
                        <div className="h-2 rounded-full" style={{ width: `${pct(n)}%`, backgroundColor: PRIORITY_META[p].color }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <section className={`${cardBase} overflow-hidden`}>
            <div className={`flex items-center gap-3 px-5 py-4 ${overdue.length ? 'bg-red-50 dark:bg-red-500/10' : ''}`}>
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${overdue.length ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400'}`}>
                {overdue.length ? <BiErrorCircle size={20} /> : <BiCheckCircle size={20} />}
              </span>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">Tarefas atrasadas</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400">Não concluídas, com data final anterior a hoje.</p>
              </div>
              <span className={`ml-auto rounded-full px-3 py-0.5 text-sm font-semibold ${overdue.length ? 'bg-red-600 text-white' : 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300'}`}>
                {overdue.length}
              </span>
            </div>
            {overdue.length === 0 ? (
              <p className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">Nenhuma tarefa em aberto com prazo vencido.</p>
            ) : (
              <ul className="divide-y divide-gray-200 dark:divide-white/10">
                {overdue.map((t) => {
                  const key = getTaskDateKey(t)!;
                  const days = daysBetween(key, today);
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setOpenTaskId(String(t.id))}
                        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 border-l-4 border-red-500 px-5 py-3 text-left hover:bg-gray-50 dark:hover:bg-white/5 transition"
                      >
                        <span className="min-w-0 flex-1 truncate font-semibold text-gray-900 dark:text-gray-50">{t.title}</span>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-gray-800 dark:text-gray-100"
                          style={{ backgroundColor: `${STATUS_META[t.status].color}26`, border: `1px solid ${STATUS_META[t.status].color}` }}
                        >
                          {STATUS_META[t.status].label}
                        </span>
                        <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                          {formatDateKey(key)} · {days} {days === 1 ? 'dia' : 'dias'} de atraso
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      {openTask && <TaskDetailsModal task={openTask} onClose={() => setOpenTaskId(null)} />}
    </div>
  );
}
