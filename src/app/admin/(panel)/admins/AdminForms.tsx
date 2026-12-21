"use client";

import { useActionState } from "react";
import {
  addAdmin,
  removeAdmin,
  resetAdminMfa,
  resetAdminPassword,
  type AdminState,
} from "./actions";
import PasswordField from "./PasswordField";

const box =
  "w-full min-h-11 border border-hair bg-ink px-3 py-2 text-paper focus:border-gold";
const gold =
  "min-h-11 bg-gold px-6 text-xs font-semibold uppercase tracking-[0.18em] text-ink hover:bg-[#e2c873] disabled:opacity-60";

function Msg({ state, ok }: { state: AdminState; ok: string }) {
  return (
    <>
      {state.error && (
        <p role="alert" className="text-sm text-[#ff9b8a]">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="text-sm text-gold">
          {ok}
        </p>
      )}
    </>
  );
}

export function AddAdminForm() {
  const [state, action, pending] = useActionState<AdminState, FormData>(
    addAdmin,
    {},
  );

  return (
    <form action={action} className="space-y-4 border border-hair p-6">
      <h2 className="text-[1.6rem]">Add an administrator</h2>
      <p className="text-sm text-silver">
        Use <b>Generate</b> for the temporary password, copy it, and give it to
        the person in person or by phone. They should change it after their
        first sign-in (Account page).
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="a-name" className="mb-1 block text-sm text-soft">
            Name
          </label>
          <input
            id="a-name"
            name="fullName"
            required
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
            className={box}
          />
        </div>
        <div>
          <label htmlFor="a-email" className="mb-1 block text-sm text-soft">
            Email
          </label>
          <input
            id="a-email"
            name="email"
            type="email"
            required
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            data-1p-ignore
            data-lpignore="true"
            className={box}
          />
        </div>
      </div>

      {/* A new key empties the field after a successful save */}
      <PasswordField
        key={String(state.ok)}
        id="a-pass"
        name="password"
        label="Temporary password"
      />

      <div>
        <label htmlFor="a-mine" className="mb-1 block text-sm text-soft">
          Your own password (to confirm)
        </label>
        <input
          id="a-mine"
          name="myPassword"
          type="password"
          required
          autoComplete="current-password"
          className={box}
        />
      </div>

      <Msg state={state} ok="Administrator added." />
      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Adding…" : "Add administrator"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(
    resetAdminPassword,
    {},
  );

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <PasswordField
        key={String(state.ok)}
        id={`r-pass-${id}`}
        name="password"
        label="New temporary password"
      />
      <div>
        <label
          htmlFor={`r-mine-${id}`}
          className="mb-1 block text-sm text-soft"
        >
          Your own password (to confirm)
        </label>
        <input
          id={`r-mine-${id}`}
          name="myPassword"
          type="password"
          required
          autoComplete="current-password"
          className={box}
        />
      </div>
      <Msg state={state} ok="Password reset. Give them the new password." />
      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Saving…" : "Reset password"}
      </button>
    </form>
  );
}

export function RemoveAdminForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(
    removeAdmin,
    {},
  );

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="confirm"
          required
          pattern="REMOVE"
          autoComplete="off"
          placeholder="Type REMOVE"
          aria-label="Type REMOVE to confirm"
          className={box}
        />
        <input
          name="myPassword"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          aria-label="Your password"
          className={box}
        />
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
  const [state, action, pending] = useActionState<AdminState, FormData>(
    resetAdminMfa,
    {},
  );

  return (
    <form action={action} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-silver">
        Use this when the person lost their phone. They will set up two-factor
        sign-in again at their next sign-in.
      </p>
      <input
        name="myPassword"
        type="password"
        required
        autoComplete="current-password"
        placeholder="Your password"
        aria-label="Your password"
        className={box}
      />
      <Msg state={state} ok="Two-factor sign-in was reset." />
      <button type="submit" disabled={pending} className={gold}>
        {pending ? "Saving…" : "Reset two-factor"}
      </button>
    </form>
  );
}