"use client";

import { createContext, useContext } from "react";

// Ostrý provoz (OBCHOD_OSTRY=1) zná jen server. Layout e-shopu ho sem předá,
// aby se podle něj mohly řídit i části běžící v prohlížeči.
const Ostry = createContext(false);

export function RezimProvider({
  ostry,
  children,
}: {
  ostry: boolean;
  children: React.ReactNode;
}) {
  return <Ostry.Provider value={ostry}>{children}</Ostry.Provider>;
}

export const useOstry = () => useContext(Ostry);
