"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function MfaVerify() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const supabase = createClient();
    const { data: list } = await supabase.auth.mfa.listFactors();
    const factor = list?.totp?.[0];
    if (!factor) {
      router.replace("/admin/mfa/setup");
      return;
    }

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId: factor.id,
      code: code.trim(),
    });
    if (error) {
      setError("That code is not correct. Enter the newest 6-digit code.");
      setBusy(false);
      setCode("");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="code" className="mb-2 block text-sm text-soft">6-digit code from your authenticator app</label>
        <input
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          pattern="[0-9]{6}"
          required
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="w-full min-h-12 border border-hair bg-ink px-4 py-3 text-center text-xl tracking-[0.4em] text-paper focus:border-gold"
        />
      </div>
      {error && <p role="alert" className="text-sm text-[#ff9b8a]">{error}</p>}
      <button
        type="submit"
        disabled={busy || code.length !== 6}
        className="min-h-12 w-full bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {busy ? "Checking…" : "Continue"}
      </button>
    </form>
  );
}