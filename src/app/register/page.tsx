import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { RegisterForm } from "../components";
import { getCurrentUser } from "@/lib/auth";
import { DatabaseSetupNotice } from "../setup-notice";
import { isDatabaseConfigured } from "@/lib/prisma";

export default function RegisterPage() {
  return <Suspense fallback={<div className="auth-page"><div className="auth-card">Preparing account setup…</div></div>}><RegisterContent /></Suspense>;
}

async function RegisterContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="auth-page"><DatabaseSetupNotice /></div>;
  const user = await getCurrentUser();
  if (user) return <div className="auth-page"><div className="auth-card"><span className="eyebrow">Your WebCraft account</span><h1>You’re already signed in.</h1><p>Head back to your dashboard to continue.</p><Link className="button button-primary" href="/dashboard">Open dashboard</Link></div></div>;
  return <div className="auth-page"><div className="auth-aside"><span className="eyebrow">Come build with us</span><h2>Your next great project starts here.</h2><p>Join as a buyer to find great talent, or as a seller to share your services.</p></div><div className="auth-card"><span className="eyebrow">Join the marketplace</span><h1>Create an account</h1><p>Choose how you’d like to use WebCraft.</p><RegisterForm /></div></div>;
}
