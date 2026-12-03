import React from 'react';
import { BiCalendar, BiBarChartAlt2 } from 'react-icons/bi';

export const navItems: { name: string; href: string; icon: string | React.ReactNode }[] = [
  { name: 'Kanban', href: '/', icon: '/icons/ci_dashboard-02.svg' },
  { name: 'Calendário', href: '/calendario', icon: <BiCalendar size={26} /> },
  { name: 'Visão geral', href: '/visao-geral', icon: <BiBarChartAlt2 size={26} /> },
];
