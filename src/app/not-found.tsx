import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-amber-500 mb-4">404</h1>
        <h2 className="text-xl font-semibold mb-2">Stránka nenalezena</h2>
        <p className="text-muted-foreground mb-6">
          Požadovaná stránka neexistuje.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-amber-500 text-white px-6 py-3 font-medium hover:bg-amber-600 transition-colors"
        >
          Zpět na přehled
        </Link>
      </div>
    </div>
  );
}
