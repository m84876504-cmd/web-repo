import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowUpRight, ClipboardList, ShoppingBag } from "lucide-react";
import { logoutAction, respondToProposalAction } from "@/app/actions";
import { PageIntro } from "@/app/site-shell";
import { DatabaseSetupNotice } from "@/app/setup-notice";
import { requireRole } from "@/lib/auth";
import { formatUsd } from "@/lib/format";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export default function BuyerDashboard() {
  return <Suspense fallback={<div className="section section-padded"><p className="muted">Loading buyer dashboard…</p></div>}><BuyerContent /></Suspense>;
}

async function BuyerContent() {
  await connection();
  if (!isDatabaseConfigured()) return <div className="section section-padded"><DatabaseSetupNotice /></div>;
  const buyer = await requireRole("BUYER");
  const [orders, requests] = await Promise.all([
    prisma.order.findMany({
      where: { buyerId: buyer.id },
      include: { seller: { select: { name: true } }, extras: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.quoteRequest.findMany({
      where: { buyerId: buyer.id },
      include: { category: true, proposals: { include: { seller: { select: { name: true } } }, orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return (
    <div className="section section-padded dashboard-page">
      <div className="dashboard-topbar"><div><span className="eyebrow">Buyer workspace</span><strong>Welcome, {buyer.name}</strong></div><form action={logoutAction}><button className="text-button">Sign out</button></form></div>
      <PageIntro eyebrow="Your work, in one place" title="Buyer dashboard" description="Keep up with every order, compare seller proposals, and get your next project moving." />
      <nav className="dashboard-shortcuts" aria-label="Buyer dashboard sections"><a href="#orders">Orders</a><a href="#project-briefs">Project briefs</a><Link href="/services">Browse services <ArrowUpRight size={14} /></Link><Link href="/get-a-quote">Create a project brief</Link></nav>
      <div className="stat-grid"><article className="stat-card"><span>Total orders</span><strong>{orders.length}</strong><small>Every amount shown in USD</small><ShoppingBag size={19} /></article><article className="stat-card"><span>Project briefs</span><strong>{requests.length}</strong><small>Custom quote requests</small><ClipboardList size={19} /></article><article className="stat-card"><span>Open proposals</span><strong>{requests.reduce((total, request) => total + request.proposals.filter((proposal) => proposal.status === "PENDING").length, 0)}</strong><small>Waiting for your response</small><ArrowUpRight size={19} /></article></div>
      <section className="dashboard-section" id="orders"><div className="section-heading"><div><span className="eyebrow">Your purchases</span><h2>Orders</h2></div><Link className="text-link" href="/services">Explore services <ArrowUpRight size={16} /></Link></div>
        {orders.length ? <div className="table-scroll"><table><thead><tr><th>Project</th><th>Seller</th><th>Status</th><th>Amount (USD)</th><th>Date</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><b>{order.serviceTitle}</b><small>{order.packageTitle}{order.quantity > 1 ? ` · ${order.quantity} hours × ${formatUsd(order.unitPrice)}/hr` : ""}{order.extras.length ? ` · ${order.extras.map((item) => item.title).join(", ")}` : ""}{order.serviceFee.greaterThan(0) ? ` · service fee ${formatUsd(order.serviceFee)}` : ""}</small></td><td>{order.seller?.name ?? "WebCraft marketplace"}</td><td><span className={`status-pill status-${order.status.toLowerCase()}`}>{order.status.replace("_", " ")}</span></td><td className="money-cell">{formatUsd(order.totalAmount)}</td><td>{new Date(order.createdAt).toLocaleDateString("en-US")}</td></tr>)}</tbody></table></div> : <div className="empty-state"><p>Your order history will show up here.</p><Link className="button button-secondary" href="/services">Browse services</Link></div>}
      </section>
      <section className="dashboard-section" id="project-briefs"><div className="section-heading"><div><span className="eyebrow">Made for your project</span><h2>Custom quote requests</h2></div><Link className="button button-secondary button-small" href="/get-a-quote">New project brief</Link></div>
        {requests.length ? <div className="request-list">{requests.map((request) => <article className="request-card" key={request.id}><div className="request-meta"><span className="category-pill">{request.category?.name ?? "Other"}</span><span className={`status-pill status-${request.status.toLowerCase()}`}>{request.status}</span></div><h3>{request.title}</h3><p>{request.description}</p><div className="proposal-list">{request.proposals.map((proposal) => <div className="proposal-card" key={proposal.id}><div><b>{proposal.seller.name}</b><p>{proposal.solution}</p><small>{proposal.deliveryDays} day delivery · {proposal.status.toLowerCase()}</small></div><strong>{formatUsd(proposal.quotationPrice)}</strong>{proposal.status === "PENDING" && request.status === "OPEN" && <div className="proposal-actions"><form action={respondToProposalAction}><input type="hidden" name="proposalId" value={proposal.id} /><input type="hidden" name="decision" value="ACCEPTED" /><button className="button button-primary button-small">Accept &amp; order</button></form><form action={respondToProposalAction}><input type="hidden" name="proposalId" value={proposal.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="text-button">Decline</button></form></div>}</div>)}</div>{!request.proposals.length && <p className="muted">Your request is open. Seller proposals will appear here.</p>}</article>)}</div> : <div className="empty-state"><p>Describe the project you have in mind and compare custom seller proposals.</p><Link className="button button-secondary" href="/get-a-quote">Get a custom quote</Link></div>}
      </section>
    </div>
  );
}
