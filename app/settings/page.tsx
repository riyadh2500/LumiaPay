import { redirect } from "next/navigation";
import AppShell from "@/components/app-shell";
import SettingsForm from "@/components/settings-form";
import DeveloperModeToggle from "@/components/developer-mode-toggle";
import { Settings, Code2 } from "lucide-react";
import Script from "next/script";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Settings — LumiaPay" };

export default async function SettingsPage() {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      redirect("/login");
    }

    const circleAppId = process.env.NEXT_PUBLIC_CIRCLE_APP_ID;

    return (
      <AppShell email={user.email}>
        {circleAppId && (
          <Script
            src="https://sdk.circle.com/v1/w3s-pw-sdk.umd.min.js"
            strategy="afterInteractive"
          />
        )}

        <div>
          <span className="eyebrow">
            <Settings size={13} /> Settings
          </span>
          <h1 className="heading">Account settings</h1>
          <p className="subheading">
            Connect your Circle Wallet to automatically fill your payment wallet address.
          </p>
        </div>

        <SettingsForm />

        <div style={{ marginTop: "32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <Code2 size={13} color="var(--muted)" />
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Developer
            </span>
          </div>
          <DeveloperModeToggle />
        </div>
      </AppShell>
    );
  } catch (err) {
    console.error("[Settings Page Error]", err);
    // Show friendly error instead of crashing
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Settings temporarily unavailable</h2>
        <p style={{ color: "#64748b", marginTop: "8px" }}>
          Error: {err instanceof Error ? err.message : "Unknown error"}
        </p>
        <a href="/dashboard" style={{ marginTop: "16px", display: "inline-block", color: "#1d5c3a" }}>
          ← Back to dashboard
        </a>
      </div>
    );
  }
}
