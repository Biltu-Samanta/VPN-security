import { useEffect, useState } from "react";

const KEY = "shyldx.sidebar";

/** Sidebar open/closed, stored per browser. Starts open until the user closes it. */
export function useSidebar() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    setOpen(localStorage.getItem(KEY) !== "closed");
  }, []);
  const toggle = () =>
    setOpen((o) => {
      const next = !o;
      localStorage.setItem(KEY, next ? "open" : "closed");
      return next;
    });
  return { open, toggle };
}
