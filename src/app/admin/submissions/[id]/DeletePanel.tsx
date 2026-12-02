"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { deleteSubmission, type DeleteState } from "../../actions";
import { deletionReasons } from "../../constants";

/** Admin-only "danger zone": permanent deletion with a typed confirmation. */
export function DeletePanel({ id, reference }: { id: string; reference: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [state, action, pending] = useActionState<DeleteState, FormData>(deleteSubmission, {});
  const matches = typed.trim().toUpperCase() === reference;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border-2 border-saffron-deep/40 px-4 py-2 text-sm font-semibold text-saffron-deep hover:border-saffron-deep hover:bg-saffron-deep hover:text-white"
      >
        <Trash2 className="size-4" aria-hidden /> Delete permanently…
      </button>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <p className="rounded-2xl bg-saffron-deep/10 px-4 py-3 text-sm text-saffron-deep">
        This permanently deletes the submission and all its notes. <strong>It cannot be undone.</strong> Only the reference,
        form type, your name, the date and the reason are kept in the deletion log.
      </p>
      <div className="space-y-1.5">
        <label htmlFor="delete-reason" className="block text-sm font-semibold text-navy">
          Reason
        </label>
        <select
          id="delete-reason"
          name="reason"
          required
          defaultValue=""
          className="block w-full rounded-xl border border-navy/20 bg-white px-3 py-2.5 text-sm"
        >
          <option value="" disabled>
            Choose a reason
          </option>
          {deletionReasons.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="delete-confirm" className="block text-sm font-semibold text-navy">
          Type <span className="font-mono">{reference}</span> to confirm
        </label>
        <input
          id="delete-confirm"
          name="confirm"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="block w-full rounded-xl border border-navy/20 bg-white px-3 py-2.5 font-mono text-sm uppercase"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-saffron-deep">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={!matches || pending}
          className="inline-flex items-center gap-2 rounded-full bg-saffron-deep px-4 py-2 text-sm font-semibold text-white hover:bg-[#8a4b06] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
          Delete permanently
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setTyped("");
          }}
          className="rounded-full border border-navy/20 px-4 py-2 text-sm text-navy hover:border-navy"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
