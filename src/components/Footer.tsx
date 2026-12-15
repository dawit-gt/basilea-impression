import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

const link = "block text-sm text-silver transition-colors hover:text-gold";
const heading =
  "mb-3.5 block text-xs font-medium uppercase tracking-[0.24em] text-gold";

export default function Footer() {
  return (
    <footer className="border-t border-hair bg-ink">
      <div className="mx-auto grid max-w-[1280px] gap-9 px-5 pb-24 pt-14 lg:grid-cols-[2fr_1fr_1.4fr] lg:px-12 lg:pb-12 lg:pt-[72px]">
        <div>
          <b className={heading}>Basilea Impressions</b>
          <p className="max-w-[40ch] text-sm text-silver">
            Architectural and interior design and design-build execution in{" "}
            {SITE.address}.
          </p>
          <p className="font-serif text-xl italic text-soft">{SITE.tagline}</p>
        </div>

        <div>
          <b className={heading}>Explore</b>
          {NAV.filter((n) => n.href !== "/").map((n) => (
            <Link key={n.href} href={n.href} className={link}>
              {n.label}
            </Link>
          ))}
        </div>

        <div>
          <b className={heading}>Contact</b>
          {SITE.phones.map((p) => (
            <a key={p.href} href={p.href} className={link}>
              {p.label}
            </a>
          ))}
          <a href={`mailto:${SITE.email}`} className={link}>
            {SITE.email}
          </a>
          <div className="mt-4 flex flex-wrap gap-x-5">
            <a href={SITE.whatsapp} className={link}>WhatsApp</a>
            <a href={SITE.telegram} className={link}>Telegram</a>
            <a href={SITE.instagram} className={link}>Instagram</a>
            <a href={SITE.tiktok} className={link}>TikTok</a>
          </div>
          <p className="mt-4 text-sm text-silver">
            © 2026 Basilea Impressions. {SITE.registered}.
          </p>
        </div>
      </div>
    </footer>
  );
}
