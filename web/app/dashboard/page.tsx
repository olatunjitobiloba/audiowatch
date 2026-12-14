import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 sm:p-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Workspace Dashboard
            </h1>
            <p className="text-sm text-slate-600">
              Scaffold ready for Chunk 1 domain tables, Supabase Auth SSR, and FastAPI integration.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 transition"
          >
            Back Home
          </Link>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">No Active Domain Records Yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure your `.env.local` keys and implement Chunk 1 in `docs/chunks/chunk1.md` to connect live Supabase rows and FastAPI inference results.
          </p>
        </section>
      </div>
    </main>
  );
}
