'use client'
import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { BiMoon, BiSun } from 'react-icons/bi';
import NewCard from '@/components/newCard';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navItems } from './navItems';

export default function Header() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === 'dark';
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleNewCardClick = () => {
    setIsModalOpen(true);
  };

  return (
    <div className='fixed flex w-full items-center justify-between bg-gradient-to-t from-transparent bg-[#48409E] px-4 py-2 z-20'>
      {/* Navegação compacta: a Sidebar fica oculta no mobile */}
      <nav className="flex md:hidden gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-lg px-2.5 py-2 text-sm font-semibold text-white ${pathname === item.href ? 'bg-[#827eadc9]' : 'hover:bg-[#58548abb]'}`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="hidden md:block"></div>
      
      <div className="flex items-center gap-2">
        <button
          className="flex hover:bg-[#58548abb] bg-[#726ea8bb]  border-[#BFB9FF] rounded-lg cursor-pointer hover:shadow-lg text-white px-2.5 py-2"
          onClick={handleNewCardClick}
        >
          <strong>+ Novo Card</strong>
        </button>
        <button
          type="button"
          aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
          title={isDark ? 'Tema claro' : 'Tema escuro'}
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className="flex items-center justify-center rounded-lg bg-[#726ea8bb] hover:bg-[#58548abb] text-white p-2.5 transition"
        >
          {mounted ? (isDark ? <BiSun size={20} /> : <BiMoon size={20} />) : <span className="h-5 w-5" />}
        </button>
      </div>
      {isModalOpen && <NewCard onClose={() => setIsModalOpen(false)} />}
    </div>
  );
}
