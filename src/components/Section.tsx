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
      className={`border-t border-hair ${alt ? "bg-graphite" : "bg-ink"}`}
    >
      <div className="mx-auto max-w-[1280px] px-5 py-16 lg:px-12 lg:py-24">
        {(eyebrow || title || intro) && (
          <header className="mb-10 max-w-[760px] lg:mb-14">
            {eyebrow && (
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-gold">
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
