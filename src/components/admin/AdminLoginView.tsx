import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAdmin, type AdminSessionInfo } from "@/lib/oswalply-admin-api";

interface AdminLoginViewProps {
  onSuccess: (session: AdminSessionInfo) => void;
}

export function AdminLoginView({ onSuccess }: AdminLoginViewProps) {
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await signInAdmin(adminId, password);
      onSuccess(session);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Sign in failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-7 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-orange">Oswalply CMS</p>
            <h1 className="text-xl font-semibold tracking-tight text-foreground">Admin Sign In</h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Sign in with your Supabase admin ID or email and password to manage products, upload
          images, edit site content, and review enquiries.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-id">Admin ID or Email</Label>
            <Input
              id="admin-id"
              name="adminId"
              type="text"
              autoComplete="username"
              required
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder="admin"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            <Lock className="mr-2 h-4 w-4" />
            {loading ? "Signing in..." : "Sign In to Admin"}
          </Button>
        </form>

        <div className="mt-6 rounded-lg border border-border bg-secondary/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
          Run <code className="font-mono text-foreground">sql/oswalply_supabase_migration.sql</code>{" "}
          on your Supabase project first to create the{" "}
          <code className="font-mono text-foreground">admin_users</code> table, storage buckets, and
          default <code className="font-mono text-foreground">admin</code> credentials.
        </div>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Oswalply Website
          </Link>
        </div>
      </div>
    </div>
  );
}
