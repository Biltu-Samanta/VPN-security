// From Uiverse.io by JkHuger - https://uiverse.io/JkHuger/old-falcon-20
// MIT License, Copyright (c) JkHuger (JkHuger)

import { useId } from "react";
import { useTheme } from "@/lib/theme";
import "./ThemeSwitch.css";

/** Sun/moon dark-light switch (Uiverse "old-falcon-20") driving useTheme(). Size it with font-size. */
export function ThemeSwitch({ className }: { className?: string }) {
  const id = useId();
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <label htmlFor={id} className={["shyldx-theme", className].filter(Boolean).join(" ")}>
      <span className="shyldx-theme__toggle-wrap">
        <input
          id={id}
          className="shyldx-theme__toggle"
          type="checkbox"
          role="switch"
          checked={dark}
          onChange={toggle}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        />
        <span className="shyldx-theme__icon" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="shyldx-theme__icon-part" />
          ))}
        </span>
      </span>
    </label>
  );
}
