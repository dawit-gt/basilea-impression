export default function Section({
  eyebrow,
  title,
  intro,
  children,
  alt = false,
  id,
}: {
  eyebrow?: string;
  title?: string;
  intro?: string;
  children?: React.ReactNode;
  alt?: boolean;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`border-t border-hair bg-ink text-paper ${
        alt ? "theme-light" : ""
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-12 lg:py-24">
        {(eyebrow || title || intro) && (
          <header data-reveal className="mb-10 max-w-[760px] lg:mb-14">
            {eyebrow && (
              <p className="mb-5 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.26em] text-gold">
                <span aria-hidden="true" className="h-px w-10 bg-gold" />
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="text-[clamp(2rem,5vw,3.4rem)]">{title}</h2>
            )}
            {intro && <p className="mt-5 max-w-[62ch] text-soft">{intro}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}