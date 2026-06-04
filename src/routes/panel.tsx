import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Crown, Shield, Users, LogIn, ArrowLeft, Sparkles, LayoutDashboard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/panel")({
  head: () => ({
    meta: [
      { title: "Panel — Fun Together" },
      { name: "description", content: "Access your admin and owner panels." },
    ],
  }),
  component: PanelHub,
});

function PanelHub() {
  const [email, setEmail] = useState<string | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!mounted) return;
      if (!session) { setLoading(false); return; }
      setEmail(session.user.email ?? null);
      const { data } = await supabase.rpc("get_my_roles");
      if (mounted) {
        setRoles((data ?? []).map((r: any) => r.role));
        setLoading(false);
      }
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  const isOwner = roles.includes("owner") || roles.includes("super_admin");

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10 text-foreground">
      <header className="flex items-center justify-between px-4 py-4 border-b border-border/50 backdrop-blur sticky top-0 z-10 bg-background/70">
        <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to Room
        </Link>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-semibold">Panel Hub</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">আপনার প্যানেল</h1>
          <p className="text-muted-foreground mt-2">
            {loading ? "Loading..." : email ? `Signed in as ${email}` : "Sign in to access your panel"}
          </p>
          {roles.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {roles.map((r) => (
                <span key={r} className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!email && (
            <PanelCard
              to="/auth"
              icon={<LogIn className="h-6 w-6" />}
              title="Sign In / Sign Up"
              desc="Login to access your panels"
              accent="from-primary/30 to-primary/10"
            />
          )}

          {isOwner && (
            <>
              <PanelCard
                to="/owner"
                icon={<Crown className="h-6 w-6" />}
                title="Owner Panel"
                desc="Dashboard and overview"
                accent="from-yellow-500/30 to-orange-500/10"
              />
              <PanelCard
                to="/owner/users"
                icon={<Users className="h-6 w-6" />}
                title="Users & Roles"
                desc="Manage users and assign roles"
                accent="from-blue-500/30 to-cyan-500/10"
              />
            </>
          )}

          {email && !isOwner && (
            <div className="md:col-span-2 p-6 rounded-2xl border border-border/60 bg-card/50 backdrop-blur">
              <div className="flex items-start gap-3">
                <Shield className="h-6 w-6 text-muted-foreground mt-1" />
                <div>
                  <h3 className="font-semibold">No panel access yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    আপনার একাউন্টে এখনো কোনো admin role assign করা হয়নি। Owner কে role assign করতে বলুন।
                  </p>
                </div>
              </div>
            </div>
          )}

          <PanelCard
            to="/"
            icon={<LayoutDashboard className="h-6 w-6" />}
            title="Voice Room"
            desc="Go back to the main room"
            accent="from-purple-500/30 to-pink-500/10"
          />
        </div>

        {email && (
          <button
            onClick={async () => { await supabase.auth.signOut(); }}
            className="mt-8 text-sm text-muted-foreground hover:text-destructive"
          >
            Sign out
          </button>
        )}
      </main>
    </div>
  );
}

function PanelCard({
  to, icon, title, desc, accent,
}: { to: string; icon: React.ReactNode; title: string; desc: string; accent: string }) {
  return (
    <Link
      to={to}
      className={`group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 backdrop-blur p-6 hover:border-primary/50 transition-all hover:shadow-lg hover:-translate-y-0.5`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${accent} opacity-0 group-hover:opacity-100 transition-opacity`} />
      <div className="relative">
        <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-4">
          {icon}
        </div>
        <h3 className="font-semibold text-lg">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{desc}</p>
      </div>
    </Link>
  );
}
