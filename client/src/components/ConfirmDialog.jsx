import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { AlertTriangleIcon } from './Icons.jsx';

export default function ConfirmDialog({
  open,
  title = 'Delete task?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} size="sm">
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangleIcon className="h-5 w-5" />
        </span>
        <p className="pt-1 text-sm leading-6 text-slate-600">{message}</p>
      </div>

      <div className="mt-7 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
