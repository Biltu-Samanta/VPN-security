/* From Uiverse.io by Nawsome - https://uiverse.io/Nawsome/slimy-tiger-93
   MIT License, Copyright (c) Nawsome */

import "./LoaderSquares.css";

type LoaderSquaresProps = {
  /** Text announced to screen readers while the loader runs. */
  label?: string;
  /** Extra classes; set font-size here to resize the whole loader. */
  className?: string;
};

/** Uiverse "slimy-tiger-93": five squares that walk a loop while work runs. */
export function LoaderSquares({ label = "Loading", className = "" }: LoaderSquaresProps) {
  return (
    <div role="status" aria-label={label} className={`shyldx-loader ${className}`.trim()}>
      <span className="sr-only">{label}</span>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`shyldx-loader__square shyldx-loader__square--${n}`} />
      ))}
    </div>
  );
}
