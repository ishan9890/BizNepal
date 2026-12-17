export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-10 max-w-3xl border-b border-line pb-8">
      <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">{title}</h1>
      {intro && <p className="mt-4 text-lg leading-relaxed text-stone">{intro}</p>}
    </div>
  );
}
