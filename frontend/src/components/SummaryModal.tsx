interface SummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  heading: string;
  summary: string;
}

export function SummaryModal({ isOpen, onClose, heading, summary }: SummaryModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[85vh] flex flex-col">
        <div className="p-6 overflow-y-auto flex-1">
          <h3 className="text-lg font-semibold text-slate-800 mb-2">{heading}</h3>
          <div className="text-slate-700 whitespace-pre-wrap">{summary}</div>
        </div>
        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
