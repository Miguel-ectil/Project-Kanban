'use client';
import React, { useMemo, useState } from 'react';
import { BiChevronLeft, BiChevronRight } from 'react-icons/bi';
import { useTasks } from '@/context/TasksContext';
import TaskDetailsModal from '@/components/TaskDetailsModal';
import {
  STATUS_META, STATUS_ORDER, Task, TaskStatus, formatDateKey, groupTasksByDate, toDateKey, todayKey,
} from '@/lib/taskStats';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MAX_CHIPS = 3;
const card = 'rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1e1d2b] shadow-sm';

export default function CalendarPage() {
  const { tasks, loading } = useTasks();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  const { byDate, undated } = useMemo(() => groupTasksByDate(tasks), [tasks]);
  const today = todayKey();
  const openTask: Task | undefined = tasks.find((t) => String(t.id) === openTaskId);

  const changeMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
    setSelectedDay(null);
  };
  const goToday = () => {
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelectedDay(today);
  };

  // Células do mês: espaços vazios até o 1º dia da semana + dias do mês.
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedTasks = selectedDay ? byDate[selectedDay] || [] : [];
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const monthCounts = STATUS_ORDER.reduce((acc, st) => ({ ...acc, [st]: 0 }), {} as Record<TaskStatus, number>);
  Object.entries(byDate).forEach(([k, list]) => { if (k.startsWith(monthPrefix)) list.forEach((t) => { monthCounts[t.status] += 1; }); });
  const hasAnyDate = Object.keys(byDate).length > 0;

  return (
    <div className="flex min-h-screen flex-col items-stretch justify-start py-24 w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#48409E] dark:text-[#BFB9FF]">Calendário</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">Tarefas organizadas pela data final.</p>
      </div>

      {loading ? (
        <div className="bg-gray-300 dark:bg-[#2c2b42] animate-pulse rounded-xl h-96" />
      ) : (
        <>
          {tasks.length === 0 && (
            <p className={`${card} mb-4 px-4 py-3 text-sm text-gray-700 dark:text-gray-300`}>
              Nenhuma tarefa encontrada. Cadastre uma tarefa pelo botão &quot;+ Novo Card&quot;.
            </p>
          )}
          {!hasAnyDate && tasks.length > 0 && (
            <p className={`${card} mb-4 px-4 py-3 text-sm text-gray-700 dark:text-gray-300`}>
              O calendário depende da data final das tarefas, e nenhuma tarefa possui uma data válida no momento.
            </p>
          )}

          <div className={`${card} p-3 sm:p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-gray-50">
                {MONTHS[month]} <span className="font-normal text-gray-500 dark:text-gray-400">{year}</span>
              </h2>
              <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-200 dark:border-white/10">
                <button type="button" aria-label="Mês anterior" onClick={() => changeMonth(-1)}
                  className="p-2 text-[#48409E] dark:text-[#BFB9FF] hover:bg-gray-100 dark:hover:bg-white/10 transition">
                  <BiChevronLeft size={22} />
                </button>
                <button type="button" onClick={goToday}
                  className="border-x border-gray-200 dark:border-white/10 px-4 py-2 text-sm font-semibold text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-white/10 transition">
                  Hoje
                </button>
                <button type="button" aria-label="Próximo mês" onClick={() => changeMonth(1)}
                  className="p-2 text-[#48409E] dark:text-[#BFB9FF] hover:bg-gray-100 dark:hover:bg-white/10 transition">
                  <BiChevronRight size={22} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {STATUS_ORDER.map((st) => (
                <span key={st} className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-white/10 px-2.5 py-1 text-xs text-gray-700 dark:text-gray-200">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_META[st].color }} />
                  {STATUS_META[st].label}
                  <strong>{monthCounts[st]}</strong>
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-1 sm:mb-2">
              {WEEKDAYS.map((w) => (
                <div key={w} className="text-center text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {cells.map((day, i) => {
                if (day === null) return <div key={`e${i}`} />;
                const key = toDateKey(year, month, day);
                const dayTasks = byDate[key] || [];
                const isToday = key === today;
                const isSelected = key === selectedDay;
                const weekend = (firstWeekday + day - 1) % 7 === 0 || (firstWeekday + day - 1) % 7 === 6;
                return (
                  <div
                    key={key}
                    role="button"
                    tabIndex={0}
                    aria-label={`Dia ${day}${dayTasks.length ? `, ${dayTasks.length} tarefa(s)` : ''}`}
                    onClick={() => setSelectedDay(isSelected ? null : key)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedDay(isSelected ? null : key); }}
                    className={`min-h-[3.5rem] sm:min-h-[6.5rem] rounded-lg border p-1 sm:p-1.5 cursor-pointer overflow-hidden transition hover:border-[#48409E] dark:hover:border-[#BFB9FF]
                      ${isToday ? 'bg-[#48409E]/10 dark:bg-[#BFB9FF]/10 border-[#48409E] dark:border-[#BFB9FF]'
                        : weekend ? 'bg-gray-50 dark:bg-white/[0.03] border-gray-200 dark:border-white/10'
                        : 'bg-white dark:bg-[#1e1d2b] border-gray-200 dark:border-white/10'}
                      ${isSelected ? 'ring-2 ring-[#48409E] dark:ring-[#BFB9FF]' : ''}`}
                  >
                    <span
                      className={`inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-1 text-xs sm:text-sm
                        ${isToday ? 'bg-[#48409E] text-white font-bold' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      {day}
                    </span>
                    <div className="flex flex-wrap gap-0.5 mt-1 sm:hidden">
                      {dayTasks.map((t) => (
                        <span key={t.id} className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_META[t.status].color }} />
                      ))}
                    </div>
                    <div className="hidden sm:flex flex-col gap-1 mt-1">
                      {dayTasks.slice(0, MAX_CHIPS).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          title={`${t.title} — ${STATUS_META[t.status].label}`}
                          onClick={(e) => { e.stopPropagation(); setOpenTaskId(String(t.id)); }}
                          className="truncate rounded-md py-0.5 pl-1.5 pr-1 text-left text-xs font-medium text-gray-800 dark:text-gray-100 hover:brightness-95 dark:hover:brightness-125 transition"
                          style={{ backgroundColor: `${STATUS_META[t.status].color}26`, borderLeft: `3px solid ${STATUS_META[t.status].color}` }}
                        >
                          {t.title}
                        </button>
                      ))}
                      {dayTasks.length > MAX_CHIPS && (
                        <span className="pl-1 text-xs text-gray-500 dark:text-gray-400">+{dayTasks.length - MAX_CHIPS} mais</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedDay && (
            <div className={`${card} mt-4 p-4`}>
              <strong className="text-gray-900 dark:text-gray-50">Tarefas de {formatDateKey(selectedDay)}</strong>
              {selectedTasks.length === 0 ? (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Nenhuma tarefa com data final neste dia.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {selectedTasks.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setOpenTaskId(String(t.id))}
                        className="flex w-full items-center gap-2 rounded-lg border border-gray-200 dark:border-white/10 py-2 pl-3 pr-3 text-left text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/5 transition"
                        style={{ borderLeft: `4px solid ${STATUS_META[t.status].color}` }}
                      >
                        <span className="truncate font-semibold">{t.title}</span>
                        <span className="ml-auto shrink-0 text-xs text-gray-600 dark:text-gray-400">{STATUS_META[t.status].label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {undated.length > 0 && (
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              {undated.length} {undated.length === 1 ? 'tarefa não aparece' : 'tarefas não aparecem'} no calendário
              por não {undated.length === 1 ? 'ter' : 'terem'} uma data final válida (ex.: tarefas concluídas, cujo prazo
              é substituído por &quot;Finalizado&quot;).
            </p>
          )}
        </>
      )}

      {openTask && <TaskDetailsModal task={openTask} onClose={() => setOpenTaskId(null)} />}
    </div>
  );
}
