import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { signOut } from "./actions";

const navLink =
  "flex min-h-11 shrink-0 items-center whitespace-nowrap text-xs font-medium uppercase tracking-[0.18em] text-soft transition-colors hover:text-gold";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { admin, user } = await requireAdmin();

  return (
    <div className="min-h-screen">
      <header className="border-b border-hair bg-ink">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
          <Link href="/admin" className="block">
            <b className="font-serif text-2xl font-semibold tracking-[0.06em] text-gold">
              BASILEA
            </b>
            <span className="ml-3 text-[10px] tracking-[0.4em] text-silver">
              ADMIN
            </span>
          </Link>

          <nav
            aria-label="Admin"
            className="-mx-5 flex w-[calc(100%+2.5rem)] items-center gap-x-5 overflow-x-auto px-5 md:mx-0 md:w-auto md:flex-wrap md:overflow-visible md:px-0"
          >
            <Link href="/admin" className={navLink}>Overview</Link>
            <Link href="/admin/projects" className={navLink}>Projects</Link>
            <Link href="/admin/showcase" className={navLink}>Showcase</Link>
            <Link href="/admin/home-images" className={navLink}>Home images</Link>
            <Link href="/admin/services" className={navLink}>Services</Link>
            <Link href="/admin/inquiries" className={navLink}>Inquiries</Link>
            <Link href="/admin/quotations" className={navLink}>Quotations</Link>
            <Link href="/admin/admins" className={navLink}>Admins</Link>
            <Link href="/admin/activity" className={navLink}>Activity</Link>
            <Link href="/admin/account" className={navLink}>Account</Link>
            <form action={signOut}>
              <button type="submit" className={navLink}>
                Sign out
              </button>
            </form>
          </nav>
        </div>
        <p className="mx-auto max-w-[1100px] px-5 pb-2 text-xs text-silver">
          Signed in as {admin.full_name ?? user.email}
        </p>
      </header>

      <main className="mx-auto max-w-[1100px] px-5 py-10">{children}</main>
    </div>
  );
}