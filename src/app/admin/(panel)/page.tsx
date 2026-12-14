import type { Metadata } from "next";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = { title: "Admin dashboard", robots: { index: false } };

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  // Check again here, not only in the layout: pages and layouts can render in
  // parallel, so every place that reads data protects itself.
  const admin = await requireAdmin();
  const [customers, products, orders, pending] = await Promise.all([
    prisma.user.count({ where: { role: { name: "CUSTOMER" } } }),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
  ]);
  const stats = [
    { label: "Customers", value: customers },
    { label: "Active products", value: products },
    { label: "Orders", value: orders },
    { label: "Pending orders", value: pending },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-muted">Signed in as {admin.email}</p>
        <h1 className="text-3xl font-extrabold text-forest">Dashboard</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5 sm:p-5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 font-heading text-3xl font-extrabold text-forest">{s.value}</p>
          </Card>
        ))}
      </div>
      <p className="text-sm text-muted">The full admin dashboard is built in Lesson 10.</p>
    </div>
  );
}
