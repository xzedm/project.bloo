"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const NowContext = createContext<number>(Date.now());

export function NowProvider({
  children,
  tickMs = 10_000,
}: {
  children: React.ReactNode;
  tickMs?: number;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), tickMs);
    return () => window.clearInterval(id);
  }, [tickMs]);

  const value = useMemo(() => now, [now]);

  return <NowContext.Provider value={value}>{children}</NowContext.Provider>;
}

export function useNow() {
  return useContext(NowContext);
}
