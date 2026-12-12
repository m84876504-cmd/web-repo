import Link from "next/link";
import { PageIntro } from "../site-shell";

export default function PrivacyPage() {
  return (
    <div className="page-placeholder policy-page">
      <PageIntro
        eyebrow="WebCraft policies"
        title="Privacy policy"
        description="What information WebCraft handles, why it is used, and the choices available to you."
      />
      <p className="policy-updated">Last updated: December 10, 2026</p>
      <p>
        WebCraft operates from Punjab, Pakistan. This policy describes the current digital-services
        marketplace. It should be reviewed by a qualified privacy professional against the laws
        that apply to WebCraft and the people it serves before public launch.
      </p>

      <section>
        <h2>Information handled by WebCraft</h2>
        <ul>
          <li>
            <strong>Account details:</strong> name, email address, account role, and a password hash.
            WebCraft does not store your password in plain text.
          </li>
          <li>
            <strong>Marketplace activity:</strong> service listings, package and extra details,
            project briefs, budgets, proposals, order status, and order price and fee records.
          </li>
          <li>
            <strong>Messages:</strong> name, email address, subject, and message submitted through
            the contact form.
          </li>
          <li>
            <strong>Sign-in data:</strong> a session cookie in your browser and a hashed session
            token with its expiry in the database.
          </li>
        </ul>
        <p>
          The current marketplace does not process payments or collect card or bank details through
          checkout. Do not include payment credentials or other highly sensitive information in a
          project brief or contact message.
        </p>
      </section>

      <section>
        <h2>How information is used</h2>
        <ul>
          <li>To create accounts, authenticate users, and provide buyer, seller, and admin areas.</li>
          <li>To publish seller listings and help buyers and sellers communicate about projects.</li>
          <li>To record proposals, order status, and the price and fee snapshots associated with an order.</li>
          <li>To answer contact requests, maintain the marketplace, and protect it from misuse.</li>
        </ul>
      </section>

      <section>
        <h2>Who can see information</h2>
        <ul>
          <li>
            Published service listings and the seller name and rating shown with them are visible
            to site visitors.
          </li>
          <li>
            Open project briefs and the buyer name are available to sellers so they can decide
            whether to respond with a proposal.
          </li>
          <li>
            A buyer and the relevant seller can see proposal and order information needed for their
            marketplace activity.
          </li>
          <li>
            Authorized WebCraft administrators can access account, contact, project, proposal, and
            order records to operate the service and provide support.
          </li>
        </ul>
        <p>
          WebCraft uses Neon PostgreSQL to store marketplace records. Hosting, database, and other
          infrastructure providers configured to run the site may process information on
          WebCraft&apos;s behalf. Information may also be disclosed where required by law or needed
          to protect users and the service.
        </p>
        <p>WebCraft does not sell personal information for advertising.</p>
      </section>

      <section>
        <h2>Cookies and security</h2>
        <p>
          Signing in uses an essential, HTTP-only session cookie that expires after 30 days. It is
          marked secure in production and uses the browser&apos;s same-site protections. The current
          marketplace does not require an advertising cookie to sign in or place an order.
        </p>
        <p>
          Passwords and session tokens are hashed before they are stored. No internet service can
          guarantee absolute security, so use a unique password and do not share your sign-in
          details.
        </p>
      </section>

      <section>
        <h2>Retention and your requests</h2>
        <p>
          Marketplace and contact records are retained for as long as needed to operate the service,
          maintain account and order history, address issues, and meet applicable obligations. The
          current site does not provide self-service account deletion or a published fixed deletion
          schedule.
        </p>
        <p>
          You can ask to access, correct, or delete information by using the{" "}
          <Link className="text-link" href="/contact">contact form</Link>. WebCraft may need to
          verify your request and may retain records that must be kept for legal, security, or
          legitimate operational reasons.
        </p>
      </section>

      <section>
        <h2>Children and policy changes</h2>
        <p>
          The marketplace is intended for people with legal capacity to enter into the agreements
          described in the Terms &amp; Conditions. If you believe a child has provided personal
          information, contact WebCraft through the contact form.
        </p>
        <p>
          This policy may be updated when the service or its data practices change. The latest
          version and update date will be posted on this page.
        </p>
      </section>

      <p className="policy-review-note">
        Owner review before launch: confirm the legal operating entity, hosting providers, retention
        schedule, and privacy requirements for every country where WebCraft will serve users.
      </p>
    </div>
  );
}
