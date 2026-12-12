import Link from "next/link";
import { PageIntro } from "../site-shell";

export default function TermsPage() {
  return (
    <div className="page-placeholder policy-page">
      <PageIntro
        eyebrow="WebCraft policies"
        title="Terms & conditions"
        description="Rules for using WebCraft’s digital-services marketplace."
      />
      <p className="policy-updated">Last updated: December 10, 2026</p>
      <p>
        These terms apply when you visit or use WebCraft. By creating an account or using a
        marketplace feature, you agree to follow them. WebCraft operates from Punjab, Pakistan;
        these terms need legal review for the business and the countries it serves before launch.
      </p>

      <section>
        <h2>Accounts and responsibilities</h2>
        <ul>
          <li>Give accurate account information and keep your sign-in details private.</li>
          <li>Use only accounts and information you are authorized to use.</li>
          <li>
            Tell WebCraft through the <Link className="text-link" href="/contact">contact form</Link>{" "}
            if you suspect account misuse or need help.
          </li>
          <li>
            You must have the legal capacity required in your location to enter into agreements
            through the marketplace.
          </li>
        </ul>
      </section>

      <section>
        <h2>Seller listings and starting-price examples</h2>
        <p>
          Sellers are responsible for their listing descriptions, package scope, prices, delivery
          estimates, revisions, extras, and ability to perform the work offered. WebCraft may show
          suggested starting-price examples for planning; these are not seller offers, price
          guarantees, or a promise that a service is available. The final scope and price must be
          confirmed with the seller.
        </p>
        <p>
          Prices and budgets on the current site are displayed in US dollars. Buyers and sellers
          should confirm the final amount, deliverables, dates, revisions, and any applicable taxes
          before proceeding.
        </p>
      </section>

      <section>
        <h2>Project briefs, proposals, and order records</h2>
        <p>
          Buyers may submit a project brief and budget. Open briefs and the buyer name are shown to
          sellers so they can decide whether to respond. Sellers are responsible for the accuracy
          of their proposals. A buyer&apos;s acceptance of a proposal creates an order record in
          WebCraft; buyers and sellers should keep a written agreement describing the scope,
          delivery, revisions, and any other terms for their project.
        </p>
        <p>
          Package orders and accepted proposals are recorded with price, status, and applicable
          platform fee and commission settings at the time of the order. The order record is not a
          payment receipt.
        </p>
      </section>

      <section>
        <h2>Payments, cancellations, and disputes</h2>
        <p>
          WebCraft does not currently process payments, hold funds, or provide an automated refund
          or chargeback service. Buyers and sellers must agree directly on how and when payment will
          be made. Do not send card or bank credentials through WebCraft forms.
        </p>
        <p>
          The current site can record order-status changes, but changing a status does not itself
          issue a refund or settle a dispute. If a disagreement arises, buyers and sellers should
          first communicate and document an outcome. They may contact WebCraft for assistance, but
          the platform does not guarantee a resolution.
        </p>
      </section>

      <section>
        <h2>Content and intellectual property</h2>
        <p>
          You keep the rights you hold in content you submit. You give WebCraft permission to host,
          display, and process that content as needed to operate the marketplace and show your
          listings, briefs, proposals, and related activity to the relevant users.
        </p>
        <p>
          Buyers and sellers must make their own written agreement about ownership or licensing of
          project deliverables. WebCraft does not transfer ownership of a seller&apos;s work or
          guarantee that a buyer will receive particular intellectual-property rights.
        </p>
      </section>

      <section>
        <h2>Acceptable use and marketplace availability</h2>
        <p>
          Do not use WebCraft to break the law, infringe another person&apos;s rights, mislead or
          impersonate someone, send spam, distribute malicious code, or interfere with the site or
          another user. WebCraft may review reports and restrict or suspend access when reasonably
          needed to protect users, comply with law, or maintain the service.
        </p>
        <p>
          The marketplace is provided on an evolving basis. Features may change or become
          temporarily unavailable. WebCraft does not guarantee a particular seller, buyer,
          proposal, project outcome, or uninterrupted availability.
        </p>
      </section>

      <section>
        <h2>Disclaimers and applicable rights</h2>
        <p>
          WebCraft provides a platform for buyers and independent sellers to find each other. To
          the extent permitted by applicable law, WebCraft does not guarantee the quality, safety,
          legality, or completion of work offered by an independent seller, and is not a party to
          agreements made directly between buyers and sellers.
        </p>
        <p>
          Nothing in these terms removes a right or protection that cannot legally be excluded.
          The legal operating entity, governing law, dispute venue, and any required consumer terms
          must be confirmed by the WebCraft owner with qualified counsel before launch.
        </p>
      </section>

      <p className="policy-review-note">
        These terms describe the current starter marketplace and are not legal advice. Have a
        qualified lawyer review them for Pakistan and any other target markets before accepting
        real projects or payments.
      </p>
    </div>
  );
}
