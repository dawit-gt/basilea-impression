
"use client";

import { useActionState } from "react";
import {
  addAdmin,
  removeAdmin,
  resetAdminMfa,
  resetAdminPassword,
  type AdminState,
} from "./actions";

const box =
  "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-paper focus:border-gold";
const gold =
  "min-h-11 bg-gold px-6 text-xs font-semibold uppercase tracking-[0.18em] text-ink hover:bg-[#e2c873] disabled:opacity-60";

function Msg({ state, ok }: { state: AdminState; ok: string }) {
  return (
    <>
      {state.error && <p role="alert" className="text-sm text-[#ff9b8a]">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-gold">{ok}</p>}
    </>
  );
}

export function AddAdminForm() {
  const [state, action, pending] = useActionState<AdminState, FormData>(addAdmin, {});

  return (
    <form action={action} className="space-y-4 border border-hair p-6">
      <h2 className="text-[1.6rem]">Add an administrator</h2>
      <p className="text-sm text-silver">
        Give them the temporary password in person or by phone, and ask them to
        change it after their first sign-in (Account page).
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="a-name" className="mb-1 block text-sm text-soft">Name</label>
          <input id="a-name" name="fullName" required className={box} />
        </div>
        <div>
          <label htmlFor="a-email" className="mb-1 block text-sm text-soft">Email</label>
          <input id="a-email" name="email" type="email" required autoComplete="off" className={box} />
        </div>
        <div>
          <label htmlFor="a-pass" className="mb-1 block text-sm text-soft">Temporary password</label>
          <input id="a-pass" name="password" type="password" required minLength={12} autoComplete="new-password" className={box} />
        </div>
        <div>
          <label htmlFor="a-mine" className="mb-1 block text-sm text-soft">Your password (to confirm)</label>
          <input id="a-mine" name="myPassword" type="password" required autoComplete="current-password" className={box} />
        </div>
      </div>

      <Msg state={state} ok="Administrator added." />
      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Adding…" : "Add administrator"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(resetAdminPassword, {});

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="password" type="password" required minLength={12} autoComplete="new-password" placeholder="New temporary password" aria-label="New temporary password" className={box} />
        <input name="myPassword" type="password" required autoComplete="current-password" placeholder="Your password" aria-label="Your password" className={box} />
      </div>
      <Msg state={state} ok="Password reset. Their other sessions end when they expire." />
      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Saving…" : "Reset password"}
      </button>
    </form>
  );
}

export function RemoveAdminForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(removeAdmin, {});

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="confirm" required pattern="REMOVE" autoComplete="off" placeholder="Type REMOVE" aria-label="Type REMOVE to confirm" className={box} />
        <input name="myPassword" type="password" required autoComplete="current-password" placeholder="Your password" aria-label="Your password" className={box} />
      </div>
      <Msg state={state} ok="Administrator removed." />
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 border border-[#ff9b8a] px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff9b8a] hover:bg-[#ff9b8a] hover:text-ink disabled:opacity-60"
      >
        {pending ? "Removing…" : "Remove administrator"}
      </button>
    </form>
  );
}

export function ResetMfaForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(resetAdminMfa, {});

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-silver">
        Use this when the person lost their phone. They will set up
        two-factor sign-in again at their next sign-in.
      </p>
      <input name="myPassword" type="password" required autoComplete="current-password" placeholder="Your password" aria-label="Your password" className={box} />
      <Msg state={state} ok="Two-factor sign-in was reset." />
      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Saving…" : "Reset two-factor"}
      </button>
    </form>
  );
}
