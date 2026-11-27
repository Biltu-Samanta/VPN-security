// From Uiverse.io by Nykolas94 - https://uiverse.io/Nykolas94/fluffy-treefrog-51
// MIT License, Copyright (c) Nykolas94

import "./FolderButton.css";

/** Uiverse "Card Folder" as a button; `open` holds the papers-out pose (dragging, analysing). */
export function FolderButton({
  title, subtitle, open = false, disabled, onClick, className,
}: { title: string; subtitle?: string; open?: boolean; disabled?: boolean; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      data-open={open || undefined}
      className={["shyldx-folder", className].filter(Boolean).join(" ")}
    >
      <span className="shyldx-folder__shape" aria-hidden="true">
        <span className="shyldx-folder__back" />
        <span className="shyldx-folder__papers">
          <span className="shyldx-paper shyldx-paper--1" />
          <span className="shyldx-paper shyldx-paper--2" />
          <span className="shyldx-paper shyldx-paper--3" />
        </span>
        <span className="shyldx-folder__front" />
      </span>
      <span className="shyldx-folder__meta">
        <span className="shyldx-folder__title">{title}</span>
        {subtitle && <span className="shyldx-folder__count">{subtitle}</span>}
      </span>
    </button>
  );
}
