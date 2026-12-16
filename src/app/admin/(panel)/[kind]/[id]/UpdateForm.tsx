"use client";

import { useActionState } from "react";
import { updateRequest, type UpdateState } from "../../actions";
import { STATUS_LABEL } from "@/lib/admin-config";

const field =
  "w-full min-h-12 border border-hair bg-ink px-4 py-3 text-paper focus:border-gold";

export default function UpdateForm({
  kind,
  id,
  status,
  notes,
  statuses,
}: {
  kind: string;
  id: string;
  status: string;
  notes: string;
  statuses: string[];
}) {
  const [state, action, pending] = useActionState<UpdateState, FormData>(
    updateRequest,
    {},
  );

  return (
    <form action={action} className="space-y-5 border border-hair p-6">
      <h2 className="text-[1.6rem]">Follow-up</h2>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />

      <div>
        <label htmlFor="status" className="mb-2 block text-sm text-soft">
          Status
        </label>
        <select id="status" name="status" defaultValue={status} className={field}>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="mb-2 block text-sm text-soft">
          Internal notes (never shown to the client)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={5}
          maxLength={4000}
          defaultValue={notes}
          className={field}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-[#ff9b8a]">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="text-sm text-gold">
          Saved.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="min-h-12 bg-gold px-8 text-xs font-semibold uppercase tracking-[0.2em] text-ink hover:bg-[#e2c873] disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}