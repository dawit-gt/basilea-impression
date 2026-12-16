export default function PageHero({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pb-12 pt-16 lg:px-12 lg:pb-16 lg:pt-24">
      <p className="mb-5 text-xs font-medium uppercase tracking-[0.26em] text-gold">
        {eyebrow}
      </p>
      <h1 className="max-w-[18ch] text-[clamp(2.4rem,7vw,4.5rem)] leading-[1]">
        {title}
      </h1>
      {intro && <p className="mt-6 max-w-[62ch] text-soft">{intro}</p>}
    </section>
  );
}