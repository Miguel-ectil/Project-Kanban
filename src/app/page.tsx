'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import KanbanCard from '@/components/KanbanCard';
import { motion } from 'framer-motion';
import Message from '@/context/ToastContext';
import Cookies from 'js-cookie';
import { useTasks } from '@/context/TasksContext';
import { updateDemoTask } from '@/lib/demoTasks';

type ColumnType = {
  name: string;
  items: any[];
};

const Home = () => {
  const [message, setMessage] = useState<string>('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

  const [columns, setColumns] = useState<{
    pendente: ColumnType;
    fazendo: ColumnType;
    aprovacao: ColumnType;
    finalizado: ColumnType;
  }>({
    pendente: { name: 'Fazer', items: [] },
    fazendo: { name: 'Fazendo', items: [] },
    aprovacao: { name: 'Aprovação', items: [] },
    finalizado: { name: 'Feito', items: [] },
  });

  const { tasks: dadosKanban, loading, isDemo, retrying, retryConnection, patchTask } = useTasks();

  useEffect(() => {
    const colunasAtualizadas: any = {
      pendente: { name: 'Fazer', items: [] },
      fazendo: { name: 'Fazendo', items: [] },
      aprovacao: { name: 'Aprovação', items: [] },
      finalizado: { name: 'Feito', items: [] },
    };

    dadosKanban.forEach((item) => {
      if (colunasAtualizadas[item.status]) colunasAtualizadas[item.status].items.push(item);
    });

    setColumns(colunasAtualizadas);
  }, [dadosKanban]);

  const renderSkeletons = () => {
    return Array.from({ length: 3 }).map((_, index) => (
      <motion.div
        key={index}
        className="bg-gray-300 dark:bg-[#2c2b42] animate-pulse rounded-lg p-4 h-24 my-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
      />
    ));
  };
 
  const moveCard = async ({ id, index, columnIndex, dragDistance }: any) => {
    console.log("Movendo card", { id, index, columnIndex, dragDistance });
  
    const columnNames: ('pendente' | 'fazendo' | 'aprovacao' | 'finalizado')[] = ['pendente', 'fazendo', 'aprovacao', 'finalizado'];
    const currentColumn = columnNames[columnIndex];
  
    let newStatus = "";
    if (dragDistance > 100 && columnIndex < columnNames.length - 1) {
      newStatus = columnNames[columnIndex + 1];
    } else if (dragDistance < -100 && columnIndex > 0) {
      newStatus = columnNames[columnIndex - 1];
    } else {
      return; // Se não houver mudança válida, sai da função
    }
  
    if (isDemo) {
      // Modo demonstração: só localStorage, nada vai para o servidor.
      const demoItem = columns[currentColumn].items[index];
      if (demoItem) updateDemoTask(demoItem.id, { status: newStatus as any });
      return;
    }

    const updatedColumns = { ...columns };
    const itemToMove = updatedColumns[currentColumn].items.splice(index, 1)[0];
  
    updatedColumns[newStatus as keyof typeof columns].items.push({ ...itemToMove, status: newStatus });
  
    console.log("Tarefa movida:", { id: itemToMove.id, status: newStatus });
  
    // Atualiza a lista de tarefas no cookie
    const savedTasks = JSON.parse(Cookies.get('kanbanTasks') || '[]');
    const updatedTasks = [
      ...savedTasks.filter((task: any) => task.id !== itemToMove.id),
      { id: itemToMove.id, status: newStatus }
    ];
    Cookies.set('kanbanTasks', JSON.stringify(updatedTasks), { expires: 7 });
  
    setColumns(updatedColumns);
    patchTask(itemToMove.id, { status: newStatus as any });
  
    try {
      const data = { 
        status: newStatus
      };
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      await axios.put(`${apiUrl}/update-task/${itemToMove.id}`, data);
  
      console.log("Status atualizado no backend:", { id, newStatus });
    } catch (error) {
      console.error("Erro ao atualizar status no backend:", error);
      setMessage("Falha ao atualizar a tarefa no servidor.");
      setMessageType("error");
    }
  };
  
  
  return (
    <div className="flex min-h-screen flex-col items-center justify-start py-24 w-full">
      {message && <Message type={messageType} message={message} />}
      {isDemo && (
        <div className="w-full mb-4 flex justify-end">
          <button
            type="button"
            onClick={retryConnection}
            disabled={retrying}
            title="Dados de exemplo salvos apenas neste navegador. Clique para tentar reconectar ao servidor."
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400 bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-900 hover:bg-amber-200 disabled:opacity-60 transition"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {retrying ? 'Conectando...' : 'Demonstração'}
          </button>
        </div>
      )}
      <motion.div
        className="grid w-full  sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {Object.entries(columns).map(([columnName, column], colIndex) => (
          <motion.div
            key={columnName}
            className="border-[#4E4563] bg-[#F2F2F2] dark:bg-[#1e1d2b] rounded-lg px-4 py-4 w-full"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1.5, scale: 1 }}
            transition={{ duration: 0.3, delay: colIndex * 0.2 }}
          >
            <strong className="text-black dark:text-gray-100 text-xl ml-2">{column.name}</strong>
            <div>
              {loading
                ? renderSkeletons()
                : column.items.map((card: any, index: any) => (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <KanbanCard
                        id={card.id}
                        title={card.title}
                        Description={card.description}
                        final_date={card.final_date}
                        priority={card.priority}
                        index={index}
                        columnIndex={colIndex}
                        moveCard={moveCard}                    
                    />
                    </motion.div>
                  ))}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Home;
