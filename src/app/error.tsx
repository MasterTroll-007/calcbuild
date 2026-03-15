"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-red-500 mb-4">Chyba</h1>
        <p className="text-muted-foreground mb-6">
          {error.message || "Něco se pokazilo."}
        </p>
        <button
          onClick={() => reset()}
          className="inline-flex items-center justify-center rounded-lg bg-amber-500 text-white px-6 py-3 font-medium hover:bg-amber-600 transition-colors"
        >
          Zkusit znovu
        </button>
      </div>
    </div>
  );
}
