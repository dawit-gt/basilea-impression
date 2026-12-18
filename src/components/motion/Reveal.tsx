import { Fragment, type CSSProperties, type ReactNode } from "react";

type Variant = "up" | "left" | "right" | "zoom";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Fades and slides its content in when it scrolls into view. */
export function Reveal({
  children,
  variant = "up",
  delayMs = 0,
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  delayMs?: number;
  className?: string;
}) {
  return (
    <div
      data-reveal={variant === "up" ? "" : variant}
      className={className}
      style={delayMs ? delay(delayMs) : undefined}
    >
      {children}
    </div>
  );
}

/** Headline words that rise in one after another (CSS only, runs on load). */
export function RevealWords({
  text,
  start = 0,
  step = 80,
}: {
  text: string;
  start?: number;
  step?: number;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="intro inline-block" style={delay(start + i * step)}>
            {w}
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}