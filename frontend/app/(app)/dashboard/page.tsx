import type { Metadata } from "next";
import { DashboardHome } from "@/features/dashboard/dashboard-home";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage() {
  return <DashboardHome />;
}