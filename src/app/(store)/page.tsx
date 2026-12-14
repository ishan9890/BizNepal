import { ButtonLink } from "@/components/ui/button";

// Temporary home page. The real storefront arrives in Lessons 4 and 5.
export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-deep">Lesson 3 · Accounts</p>
      <h1 className="mt-4 text-4xl font-extrabold leading-tight text-forest sm:text-5xl">
        BizNepal Store is under construction.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted">
        Accounts work now: create one, confirm your email, log in and out, and reset your password.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/register" size="lg">
          Create an account
        </ButtonLink>
        <ButtonLink href="/login" size="lg" variant="secondary">
          Log in
        </ButtonLink>
      </div>
    </section>
  );
}
