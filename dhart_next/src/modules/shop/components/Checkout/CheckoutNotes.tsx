'use client';

interface CheckoutNotesProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CheckoutNotes({ value, onChange }: CheckoutNotesProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined">edit_note</span>
        Notas del Pedido
      </h2>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Instrucciones especiales para la entrega, notas adicionales..."
        rows={3}
        maxLength={500}
        className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors outline-none resize-none"
      />
    </div>
  );
}
