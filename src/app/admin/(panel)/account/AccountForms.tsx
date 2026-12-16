"use client";

import { useActionState } from "react";
import {
  changePassword,
  signOutOthers,
  type AccState,
} from "./actions";

const box =
  "w-full min-h-12 border border-hair bg-ink px-4 py-3 text-paper focus:border-gold";
const gold =
  "min-h-12 bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<AccState, FormData>(
    changePassword,
    {},
  );

  return (
    <form action={action} className="space-y-5 border border-hair p-6">
      <h2 className="text-[1.6rem]">Change password</h2>
      <p className="text-sm text-silver">
        At least 12 characters, with letters and a number. You will stay signed
        in here; other devices are signed out.
      </p>

      <div>
        <label htmlFor="current" className="mb-2 block text-sm text-soft">Current password</label>
        <input id="current" name="current" type="password" autoComplete="current-password" required className={box} />
      </div>
      <div>
        <label htmlFor="next" className="mb-2 block text-sm text-soft">New password</label>
        <input id="next" name="next" type="password" autoComplete="new-password" required minLength={12} className={box} />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm text-soft">Repeat new password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={12} className={box} />
      </div>

      {state.error && <p role="alert" className="text-sm text-[#ff9b8a]">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-gold">Password changed.</p>}

      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function SignOutOthersForm() {
  const [state, action, pending] = useActionState<AccState, FormData>(
    signOutOthers,
    {},
  );

  return (
    <form action={action} className="space-y-4 border border-hair p-6">
      <h2 className="text-[1.6rem]">Other devices</h2>
      <p className="text-sm text-silver">
        Signed in on a shared or lost device? This signs you out everywhere
        except here.
      </p>

      {state.error && <p role="alert" className="text-sm text-[#ff9b8a]">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-gold">Other devices were signed out.</p>}

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 border border-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:bg-gold hover:text-ink disabled:opacity-60"
      >
        {pending ? "Working…" : "Sign out other devices"}
      </button>
    </form>
  );
}