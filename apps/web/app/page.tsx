export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
          Nasaq Web
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-zinc-900">
          Placeholder shell
        </h1>
        <p className="mt-4 text-base leading-7 text-zinc-600">
          Magic-link member pages and the internal ops panel will live here in
          later issues.
        </p>
        <p className="mt-8 text-sm text-zinc-500">
          API health:{" "}
          <code className="rounded bg-zinc-100 px-2 py-1">GET /v1/health</code>
        </p>
      </div>
    </main>
  );
}
