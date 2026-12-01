import { readPortfolioData } from "@/lib/portfolio-store";
import PortfolioClient from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function Page() {
  const initialData = await readPortfolioData();
  return <PortfolioClient initialData={initialData} />;
}
