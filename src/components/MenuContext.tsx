"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "@/i18n/navigation";

type MenuState = { open: boolean; toggle: () => void; close: () => void };

const MenuContext = createContext<MenuState | null>(null);

export function MenuProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // The menu is open only on the page where it was opened, so it closes
  // by itself once the next page has loaded
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt !== null && openedAt === pathname;

  const close = useCallback(() => setOpenedAt(null), []);
  const toggle = useCallback(
    () => setOpenedAt(open ? null : pathname),
    [open, pathname],
  );

  return (
    <MenuContext.Provider value={{ open, toggle, close }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const value = useContext(MenuContext);
  if (!value) throw new Error("useMenu must be used inside MenuProvider");
  return value;
}