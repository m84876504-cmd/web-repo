import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { loginAction, logoutAction } from "../actions";
import { LoginForm } from "../components";
import { getCurrentUser } from "@/lib/auth";
import { DatabaseSetupNotice } from "../setup-notice";
import { isDatabaseConfigured } from "@/lib/prisma";

export default function LoginPage() {
  return <Suspense fallback={<div className="auth-page"><div className="auth-card">Preparing sign in…</div></div>}><LoginContent /></Suspense>;
}

async function LoginContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="auth-page"><DatabaseSetupNotice /></div>;
  const user = await getCurrentUser();
  if (user) return <div className="auth-page"><div className="auth-card"><span className="eyebrow">Welcome back</span><h1>You’re already signed in.</h1><p>Continue to your WebCraft dashboard.</p><Link className="button button-primary" href="/dashboard">Open dashboard</Link><form action={logoutAction}><button className="button button-outline auth-logout">Sign out</button></form></div></div>;
  return <div className="auth-page"><div className="auth-aside"><span className="eyebrow">A better way to work</span><h2>Good work starts with the right people.</h2><p>Bring your next idea to a marketplace built around the people who make it real.</p></div><div className="auth-card"><span className="eyebrow">Welcome back</span><h1>Sign in</h1><p>Pick up right where you left off.</p><LoginForm loginAction={loginAction} /></div></div>;
}
