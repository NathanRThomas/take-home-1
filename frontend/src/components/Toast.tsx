interface ToastProps {
  message: string;
  type: 'success' | 'error';
}

export function Toast({ message, type }: ToastProps) {
  return (
    <div
      className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg border border-slate-200 bg-white shadow-lg ${
        type === 'error' ? 'text-red-600' : 'text-slate-800'
      }`}
    >
      {message}
    </div>
  );
}
