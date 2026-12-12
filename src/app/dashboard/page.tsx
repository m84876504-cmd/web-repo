import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default function DashboardRedirect() {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Opening your dashboard…</p></div>}><DashboardRoute /></Suspense>;
}

async function DashboardRoute(): Promise<never> {
  await connection();
  const user = await requireUser();
  return redirect(user.role === "ADMIN" ? "/dashboard/admin" : user.role === "SELLER" ? "/dashboard/seller" : "/dashboard/buyer");
}
