import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, LogOut, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdminCategoriesTab } from "@/components/admin/AdminCategoriesTab";
import { AdminEnquiriesTab } from "@/components/admin/AdminEnquiriesTab";
import { AdminLoginView } from "@/components/admin/AdminLoginView";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminRangesTab } from "@/components/admin/AdminRangesTab";
import { AdminSitePagesTab } from "@/components/admin/AdminSitePagesTab";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  fetchAdminDashboardBundle,
  getAdminSession,
  signOutAdmin,
  type AdminCategoryRecord,
  type AdminProductRecord,
  type AdminProjectEnquiryRecord,
  type AdminRangeRecord,
  type AdminSessionInfo,
  type AdminSitePageRecord,
} from "@/lib/oswalply-admin-api";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin Panel | Oswalply" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPanelPage,
});

function AdminPanelPage() {
  const [session, setSession] = useState<AdminSessionInfo | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [products, setProducts] = useState<AdminProductRecord[]>([]);
  const [categories, setCategories] = useState<AdminCategoryRecord[]>([]);
  const [ranges, setRanges] = useState<AdminRangeRecord[]>([]);
  const [pages, setPages] = useState<AdminSitePageRecord[]>([]);
  const [enquiries, setEnquiries] = useState<AdminProjectEnquiryRecord[]>([]);

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    setLoadError(null);
    try {
      const bundle = await fetchAdminDashboardBundle();
      setProducts(bundle.products);
      setCategories(bundle.categories);
      setRanges(bundle.ranges);
      setPages(bundle.pages);
      setEnquiries(bundle.enquiries);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load admin data from Supabase.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminSession()
      .then((info) => {
        if (!active) return;
        setSession(info);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (session) {
      void loadAllAdminData();
    }
  }, [session, loadAllAdminData]);

  const handleSignOut = async () => {
    await signOutAdmin();
    setSession(null);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Checking admin session...</p>
      </div>
    );
  }

  if (!session) {
    return <AdminLoginView onSuccess={(info) => setSession(info)} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary text-xs font-semibold tracking-wider text-primary-foreground">
              OS
            </span>
            <div>
              <h1 className="text-sm font-semibold text-foreground sm:text-base">
                Oswalply Admin Panel
              </h1>
              <p className="font-mono text-[11px] text-muted-foreground">{session.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loadingData}
              onClick={() => void loadAllAdminData()}
            >
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                View Site
              </Link>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void handleSignOut()}>
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loadError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
          >
            {loadError}
          </div>
        )}

        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="flex h-auto flex-wrap justify-start gap-1 bg-secondary/70 p-1">
            <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
            <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
            <TabsTrigger value="ranges">Ranges ({ranges.length})</TabsTrigger>
            <TabsTrigger value="pages">Site Pages ({pages.length})</TabsTrigger>
            <TabsTrigger value="enquiries">Enquiries ({enquiries.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <AdminProductsTab
              products={products}
              categories={categories}
              onRefresh={loadAllAdminData}
            />
          </TabsContent>

          <TabsContent value="categories">
            <AdminCategoriesTab categories={categories} onRefresh={loadAllAdminData} />
          </TabsContent>

          <TabsContent value="ranges">
            <AdminRangesTab ranges={ranges} categories={categories} onRefresh={loadAllAdminData} />
          </TabsContent>

          <TabsContent value="pages">
            <AdminSitePagesTab pages={pages} onRefresh={loadAllAdminData} />
          </TabsContent>

          <TabsContent value="enquiries">
            <AdminEnquiriesTab enquiries={enquiries} onRefresh={loadAllAdminData} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
