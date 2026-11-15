export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <section className="max-w-xl text-center">
        {/* Application name */}
        <p className="mb-3 text-sm font-medium text-blue-400">GRARAAD AI</p>

        {/* Main heading */}
        <h1 className="text-4xl font-semibold tracking-tight">
          Your intelligent workspace.
        </h1>

        {/* Short description */}
        <p className="mt-4 text-slate-400">
          Chat with AI, explore ideas, and create images in one beautiful
          workspace.
        </p>

        {/* Temporary development status */}
        <p className="mt-8 text-sm text-slate-500">
          Application foundation is ready.
        </p>
      </section>
    </main>
  );
}
