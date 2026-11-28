import { useEffect, useState } from "react";

const KEY = "shyldx.sidebar";

/** Sidebar open/closed, stored per browser. Starts open until the user closes it. */
export function useSidebar() {
  const [open, setOpenState] = useState(true);

  useEffect(() => {
    setOpenState(localStorage.getItem(KEY) !== "closed");
  }, []);

  const setOpen = (next: boolean) => {
    setOpenState(next);
    localStorage.setItem(KEY, next ? "open" : "closed");
  };

  const toggle = () => setOpen(!open);

  return { open, setOpen, toggle };
}
