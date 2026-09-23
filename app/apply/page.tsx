import Link from "next/link";
import ApplyForm from "./ApplyForm";

export default function ApplyPage() {
  return (
    <main className="inner-page">
      <header className="site-header">
        <Link href="/">
          <div className="brand-logo compact">
            <img
              className="brand-logo-image"
              src="/veipex-logo.png"
              alt="Veipex logo"
            />
          </div>
        </Link>
        <Link className="arrow-link" href="/careers">
          Back to careers <span>↗</span>
        </Link>
      </header>
      <section className="apply-layout">
        <div>
          <div className="section-kicker">Frontend Engineer</div>
          <h1>
            Bring your
            <br />
            <em>best work.</em>
          </h1>
          <p>
            Tell us a little about yourself and the work you want to do with us.
            Your application will be sent securely to our recruitment system.
          </p>
          <div className="role-notes">
            <span>Full time</span>
            <span>Remote / Hybrid</span>
            <span>Engineering</span>
          </div>
        </div>
        <ApplyForm />
      </section>
    </main>
  );
}
