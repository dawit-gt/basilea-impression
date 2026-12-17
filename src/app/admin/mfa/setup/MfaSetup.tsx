"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const box =
  "w-full min-h-12 border border-hair bg-ink px-4 py-3 text-center text-xl tracking-[0.4em] text-paper focus:border-gold";

export default function MfaSetup() {
  const router = useRouter();
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();

      // Clean up any abandoned, unfinished attempts
      const { data: list } = await supabase.auth.mfa.listFactors();
      for (const f of list?.all ?? []) {
        if (f.status === "unverified") {
          await supabase.auth.mfa.unenroll({ factorId: f.id });
        }
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Authenticator ${Date.now()}`,
      });
      if (cancelled) return;
      if (error || !data) {
        setError("Could not start the setup. Please refresh the page.");
        return;
      }
      setFactorId(data.id);
      setQr(data.totp.qr_code);
      setSecret(data.totp.secret);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const supabase = createClient();
    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: code.trim(),
    });
    if (error) {
      setError("That code is not correct. Enter the newest 6-digit code.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  if (!qr) {
    return error ? (
      <p role="alert" className="text-sm text-[#ff9b8a]">{error}</p>
    ) : (
      <p role="status" className="text-sm text-soft">Preparing…</p>
    );
  }

  return (
    <div className="space-y-5">
      <ol className="list-decimal space-y-2 pl-5 text-sm text-soft">
        <li>Install an authenticator app on your phone (Google Authenticator, Microsoft Authenticator, or Authy).</li>
        <li>In the app, add an account and scan this code.</li>
        <li>Type the 6-digit code the app shows.</li>
      </ol>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qr}
        alt="QR code to scan with your authenticator app"
        className="mx-auto h-48 w-48 bg-white p-2"
      />

      <details className="text-sm text-soft">
        <summary className="cursor-pointer text-gold">Can’t scan? Type the key instead</summary>
        <p className="mt-2 break-all font-mono text-paper">{secret}</p>
      </details>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="code" className="mb-2 block text-sm text-soft">6-digit code</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className={box}
          />
        </div>
        {error && <p role="alert" className="text-sm text-[#ff9b8a]">{error}</p>}
        <button
          type="submit"
          disabled={busy || code.length !== 6}
          className="min-h-12 w-full bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
        >
          {busy ? "Checking…" : "Turn on two-factor sign-in"}
        </button>
      </form>
    </div>
  );
}