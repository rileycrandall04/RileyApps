import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "@/lib/supabase";

interface Props {
  children: React.ReactNode;
}

export function AuthGate({ children }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!supabaseConfigured) {
    return (
      <Splash title="Supabase not configured">
        <p className="text-muted text-sm">
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in
          your <code>.env</code> to enable sign-in. The dashboard will run in
          read-only-stub mode for now.
        </p>
        <div className="mt-4">{children}</div>
      </Splash>
    );
  }

  if (!ready) return <Splash title="Loading…" />;

  if (!session) {
    async function sendLink(e: React.FormEvent) {
      e.preventDefault();
      setErr(null);
      if (!supabase) return;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) setErr(error.message);
      else setSent(true);
    }
    return (
      <Splash title="Family Dashboard">
        {sent ? (
          <p className="text-sm">Check {email} for a sign-in link.</p>
        ) : (
          <form onSubmit={sendLink} className="flex flex-col gap-2">
            <label className="text-sm">
              Email
              <input
                autoFocus
                className="input mt-1"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {err && <div className="text-danger text-xs">{err}</div>}
            <button className="btn btn-primary mt-1">Send magic link</button>
          </form>
        )}
      </Splash>
    );
  }

  return <>{children}</>;
}

function Splash({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card w-full max-w-sm">
        <h1 className="font-serif text-2xl mb-3">{title}</h1>
        {children}
      </div>
    </div>
  );
}
