import { useEffect } from 'react';

interface ConfirmationModalProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmationModal({
    open,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
}: ConfirmationModalProps) {
    useEffect(() => {
        if (!open) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onCancel();
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onCancel, open]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/45 p-4 backdrop-blur-sm"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onCancel();
            }}
        >
            <div
                className="w-full max-w-md rounded-2xl border border-[#E7DFD3] bg-[#FFFCF8] p-6 shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirmation-modal-title"
                aria-describedby="confirmation-modal-message"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <h2 id="confirmation-modal-title" className="font-serif text-[24px] text-[#1C1917]">
                    {title}
                </h2>
                <p id="confirmation-modal-message" className="mt-2 text-[14px] leading-6 text-[#57534E]">
                    {message}
                </p>

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border border-[#E7DFD3] bg-white px-4 py-2 text-[13px] font-medium text-[#57534E] transition hover:border-[#C28E5C] hover:text-[#292524] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        autoFocus
                        className="rounded-lg bg-[#B42318] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#912018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B42318] focus-visible:ring-offset-2"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
