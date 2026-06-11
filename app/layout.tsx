"use client";

import Link from "next/link";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body style={{ margin: 0, fontFamily: "Inter, sans-serif" }}>
        <div style={{ display: "flex", minHeight: "100vh" }}>

          {/* SIDEBAR */}
          <aside
            style={{
              width: 260,
              background: "#0f172a",
              color: "white",
              display: "flex",
              flexDirection: "column",
              padding: 20,
            }}
          >
            {/* BRAND */}
            <div style={{ marginBottom: 30 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>⚡ FlowForge</h2>
              <p style={{ fontSize: 12, color: "#94a3b8" }}>
                Workflow Engine
              </p>
            </div>

            {/* NAVIGATION */}
            <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <NavItem href="/dashboard" label="Dashboard" />
              <NavItem href="/workflows" label="Workflows" />
              <NavItem href="/runs" label="Runs" />
            </nav>

            {/* BOTTOM SECTION */}
            <div style={{ marginTop: "auto" }}>
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("user_role");
                  window.location.href = "/login";
                }}
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid #334155",
                  background: "transparent",
                  color: "#f87171",
                  cursor: "pointer",
                }}
              >
                Logout
              </button>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <main
            style={{
              flex: 1,
              background: "#f1f5f9",
              padding: 30,
            }}
          >
            {children}
          </main>

        </div>
      </body>
    </html>
  );
}

/* COMPONENT NAV ITEM */
function NavItem({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      style={{
        padding: "10px 12px",
        borderRadius: 8,
        color: "#cbd5e1",
        textDecoration: "none",
        fontSize: 14,
        transition: "0.2s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "#1e293b";
        (e.currentTarget as HTMLElement).style.color = "white";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "transparent";
        (e.currentTarget as HTMLElement).style.color = "#cbd5e1";
      }}
    >
      {label}
    </Link>
  );
}