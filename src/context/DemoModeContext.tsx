'use client';
import React, { createContext, useContext, useState } from 'react';

type DemoModeValue = {
  isDemo: boolean;
  setIsDemo: (value: boolean) => void;
};

const DemoModeContext = createContext<DemoModeValue>({ isDemo: false, setIsDemo: () => {} });

export const DemoModeProvider = ({ children }: { children: React.ReactNode }) => {
  const [isDemo, setIsDemo] = useState(false);
  return <DemoModeContext.Provider value={{ isDemo, setIsDemo }}>{children}</DemoModeContext.Provider>;
};

export const useDemoMode = () => useContext(DemoModeContext);
