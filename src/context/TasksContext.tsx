'use client';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import Message from '@/context/ToastContext';
import { useDemoMode } from '@/context/DemoModeContext';
import { DEMO_CHANGED_EVENT, isValidTaskList, loadDemoTasks } from '@/lib/demoTasks';
import type { Task } from '@/lib/taskStats';

// Fonte única de tarefas para Kanban, Calendário e Visão geral.
// Vive no layout, então a navegação entre telas não refaz a requisição.
type TasksValue = {
  tasks: Task[];
  loading: boolean;
  isDemo: boolean;
  retrying: boolean;
  retryConnection: () => Promise<void>;
  patchTask: (id: string | number, changes: Partial<Task>) => void;
};

const TasksContext = createContext<TasksValue | null>(null);

export const useTasks = () => {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks deve ser usado dentro de TasksProvider');
  return ctx;
};

export const TasksProvider = ({ children }: { children: React.ReactNode }) => {
  const { isDemo, setIsDemo } = useDemoMode();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');
  const [toastKey, setToastKey] = useState(0);
  const demoActiveRef = useRef(false);

  const notify = (text: string, type: 'success' | 'error' | 'info') => {
    setMessage(text);
    setMessageType(type);
    setToastKey((k) => k + 1);
  };

  // Retorna true se o backend respondeu com uma lista válida (mesmo vazia).
  const loadTasks = async (): Promise<boolean> => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const response = await axios.get(`${apiUrl}/tasks`);

      if (!isValidTaskList(response.data)) {
        throw new Error('Resposta inválida do servidor');
      }

      // Dados reais substituem completamente qualquer dado de demonstração.
      demoActiveRef.current = false;
      setIsDemo(false);
      setTasks(response.data);
      setLoading(false);
      if (response.data.length === 0) {
        notify("Nenhuma tarefa encontrada.\n por favor comece cadastrando uma tarefa.", "info");
      } else {
        setMessage("");
      }
      return true;
    } catch (error: any) {
      setIsDemo(true);
      setTasks(loadDemoTasks());
      setLoading(false);
      // O toast só aparece na transição para o modo demonstração.
      if (!demoActiveRef.current) {
        demoActiveRef.current = true;
        notify("Modo demonstração ativado. Você está utilizando dados de exemplo; suas alterações ficam salvas apenas neste navegador.", "info");
      }
      return false;
    }
  };

  const retryConnection = async () => {
    setRetrying(true);
    const ok = await loadTasks();
    setRetrying(false);
    if (ok) {
      Cookies.remove('kanbanTasks');
      notify("Conexão restabelecida. Dados reais carregados.", "success");
    } else {
      notify("Não foi possível restabelecer a conexão com o servidor.", "error");
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Em modo demonstração, recarrega do localStorage sempre que ele for alterado.
  useEffect(() => {
    if (!isDemo) return;
    const refresh = () => setTasks(loadDemoTasks());
    window.addEventListener(DEMO_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(DEMO_CHANGED_EVENT, refresh);
  }, [isDemo]);

  // Atualização local (ex.: card movido no Kanban) para as outras telas não ficarem defasadas.
  const patchTask = useCallback((id: string | number, changes: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (String(t.id) === String(id) ? { ...t, ...changes } : t)));
  }, []);

  return (
    <TasksContext.Provider value={{ tasks, loading, isDemo, retrying, retryConnection, patchTask }}>
      {message && <Message key={toastKey} type={messageType} message={message} />}
      {children}
    </TasksContext.Provider>
  );
};
