"use client";

import { useState } from "react";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

function generate() {
  for (;;) {
    const bytes = new Uint32Array(16);
    crypto.getRandomValues(bytes);
    const pw = Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
    if (/\d/.test(pw) && /[a-z]/.test(pw) && /[A-Z]/.test(pw)) return pw;
  }
}

const box =
  "min-h-11 min-w-0 flex-1 border border-hair bg-ink px-3 py-2 text-paper focus:border-gold";
const small =
  "min-h-10 border border-hair px-3 text-xs font-semibold uppercase tracking-[0.14em] text-soft hover:border-gold hover:text-gold";

export default function PasswordField({
  id,
  name,
  label,
  placeholder,
}: {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm text-soft">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
          minLength={12}
          placeholder={placeholder}
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          data-1p-ignore
          data-lpignore="true"
          className={box}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className={small}
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setValue(generate());
            setShow(true);
          }}
          className={small}
        >
          Generate
        </button>
        {value && (
          <button type="button" onClick={copy} className={small}>
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}