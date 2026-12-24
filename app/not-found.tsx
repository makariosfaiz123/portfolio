import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" data-tone="paper" className="wrap" style={{ display: "grid", alignContent: "center", justifyItems: "start", gap: 24, minHeight: "100svh" }}>
      <h1 style={{ fontSize: "var(--h1)" }}>This page doesn’t exist</h1>
      <p style={{ fontSize: "var(--lead)" }}>The address may be mistyped, or the page has moved.</p>
      <Link className="btn" href="/">
        Go to the home page
      </Link>
    </main>
  );
}
