import { isAdminAuthenticated } from "@/lib/auth";
import { readPortfolioData } from "@/lib/portfolio-store";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Studio | Rommar Portfolio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const initialData = authenticated ? await readPortfolioData() : null;

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialData={initialData}
    />
  );
}
