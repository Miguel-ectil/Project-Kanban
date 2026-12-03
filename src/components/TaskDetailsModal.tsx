'use client'
import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { BiCalendar, BiFlag, BiErrorCircle } from 'react-icons/bi';
import NewCard from '@/components/newCard';
import { PRIORITY_META, STATUS_META, Task, formatDateKey, getTaskDateKey, isTaskOverdue } from '@/lib/taskStats';

interface Props {
  task: Task;
  onClose: () => void;
}

// Detalhes somente leitura; a edição reaproveita o NewCard (mesmo fluxo do Kanban).
export default function TaskDetailsModal({ task, onClose }: Props) {
  const [editing, setEditing] = useState(false);
  const status = STATUS_META[task.status];
  const priority = PRIORITY_META[String(task.priority).toUpperCase()];
  const dateKey = getTaskDateKey(task);
  const overdue = isTaskOverdue(task);

  if (editing) {
    return (
      <NewCard
        onClose={onClose}
        id={String(task.id)}
        titleTask={task.title}
        description={task.description}
        final_date={task.final_date}
        priority={task.priority}
      />
    );
  }

  return (
    <Transition.Root show={true} as={Fragment}>
      <Dialog as="div" onClose={onClose}>
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75" />
        <div className="fixed inset-0 z-30 w-screen overflow-y-auto">
          <div className="flex h-full items-center justify-center p-4">
            <Dialog.Panel className="w-full max-w-lg overflow-hidden rounded-xl bg-white dark:bg-[#1e1d2b] text-left text-black dark:text-gray-100 shadow-xl">
              <div className="h-1.5 w-full" style={{ backgroundColor: status.color }} />
              <div className="px-5 pt-5 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold text-gray-800 dark:text-gray-100"
                    style={{ backgroundColor: `${status.color}26`, border: `1px solid ${status.color}` }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: status.color }} />
                    {status.label}
                  </span>
                  {overdue && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-500/20 px-3 py-0.5 text-xs font-semibold text-red-700 dark:text-red-300">
                      <BiErrorCircle size={14} /> Atrasada
                    </span>
                  )}
                </div>
                <Dialog.Title as="h1" className="mt-3 text-2xl font-semibold text-[#48409E] dark:text-[#BFB9FF] break-words">
                  {task.title}
                </Dialog.Title>
                <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">{task.description}</p>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-gray-100 dark:bg-[#2c2b42] p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"><BiCalendar size={14} /> Data final</dt>
                    <dd className="mt-1 font-semibold">{dateKey ? formatDateKey(dateKey) : task.final_date}</dd>
                  </div>
                  <div className="rounded-lg bg-gray-100 dark:bg-[#2c2b42] p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400"><BiFlag size={14} /> Prioridade</dt>
                    <dd className="mt-1 font-semibold" style={{ color: priority?.color }}>
                      {priority ? priority.label.toUpperCase() : task.priority}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="bg-gray-50 dark:bg-[#171624] px-4 py-2.5 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 sm:px-6">
                <button
                  type="button"
                  className="inline-flex justify-center rounded-3xl px-8 py-2 text-sm font-semibold text-red-600 dark:text-red-400 border border-red-600 dark:border-red-400 hover:bg-red-100 dark:hover:bg-red-500/10 transition"
                  onClick={onClose}
                >
                  FECHAR
                </button>
                <button
                  type="button"
                  className="inline-flex justify-center rounded-3xl bg-[#2BA700] px-12 py-2 text-sm font-semibold text-white hover:bg-[#41832b] transition"
                  onClick={() => setEditing(true)}
                >
                  Editar
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
