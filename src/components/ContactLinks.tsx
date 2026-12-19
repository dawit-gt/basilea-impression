import { SITE } from "@/lib/site";

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" className="shrink-0">
      <path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true" className="shrink-0">
      <rect x="3" y="5" width="18" height="14" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

const row =
  "group flex min-h-12 items-center gap-3 border-b border-hair text-gold transition-colors active:text-[#e2c873] lg:min-h-11 lg:border-0";
const text =
  "underline decoration-gold/50 underline-offset-4 transition-colors group-hover:decoration-gold";
const chip =
  "inline-flex min-h-11 items-center gap-2 border border-gold/60 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-gold transition-colors active:bg-gold active:text-ink lg:hover:bg-gold lg:hover:text-ink";

export function PhoneList() {
  return (
    <ul>
      {SITE.phones.map((p) => (
        <li key={p.href}>
          <a href={p.href} className={row}>
            <PhoneIcon />
            <span className={text}>{p.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function EmailLink() {
  return (
    <a href={`mailto:${SITE.email}`} className={`${row} break-all`}>
      <MailIcon />
      <span className={text}>{SITE.email}</span>
    </a>
  );
}

export function SocialChips() {
  const items = [
    { label: "WhatsApp", href: SITE.whatsapp },
    { label: "Telegram", href: SITE.telegram },
    { label: "Instagram", href: SITE.instagram },
    { label: "TikTok", href: SITE.tiktok },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <a key={i.label} href={i.href} className={chip}>
          {i.label}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}