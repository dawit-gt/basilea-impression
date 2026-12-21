
"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

const input =
  "w-full min-h-12 border border-hair bg-ink px-4 py-3 text-paper focus:border-gold";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    signIn,
    {},
  );

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm text-soft">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className={input}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm text-soft">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={input}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-[#ff9b8a]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 w-full bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-[#e2c873] disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
