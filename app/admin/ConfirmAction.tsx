import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

export default function ConfirmAction({
  title,
  children,
  confirm,
  onAccept,
  onCancel,
  reasonLabel,
  danger = false,
}: {
  title: string;
  children: ReactNode;
  confirm: string;
  onAccept: (reason: string) => Promise<boolean>;
  onCancel: () => void;
  reasonLabel?: string;
  danger?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [sending, setSending] = useState(false);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="desk-confirm"
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        if (!sending) onCancel();
      }}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const reason = String(new FormData(e.currentTarget).get("reason") || "").trim();
          setSending(true);
          try {
            await onAccept(reason);
          } finally {
            onCancel();
          }
        }}
      >
        <div className="modal-head">
          <h2 id={id}>{title}</h2>
          <button type="button" disabled={sending} aria-label="Close" onClick={onCancel}>
            <X />
          </button>
        </div>
        {children}
        {reasonLabel && (
          <label>
            {reasonLabel}
            <input required pattern=".*[^ ].*" name="reason" maxLength={240} autoComplete="off" />
          </label>
        )}
        <footer>
          <button type="button" className="secondary" disabled={sending} onClick={onCancel}>
            Cancel
          </button>
          <button className={danger ? "op-btn destructive" : "op-btn"} disabled={sending}>
            {sending ? "Saving…" : confirm}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
