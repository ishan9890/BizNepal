// Temporary home page for Lesson 1. The real storefront design arrives in a later lesson.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-deep">
        Lesson 1 · Project setup
      </p>
      <h1 className="mt-4 text-4xl font-extrabold leading-tight text-forest sm:text-5xl">
        BizNepal Store is under construction.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted">
        The frontend, the backend and the database are connected. Open{" "}
        <a className="font-semibold text-forest underline underline-offset-4" href="/api/health">
          /api/health
        </a>{" "}
        to see the server talk to PostgreSQL.
      </p>
    </main>
  );
}
