import { AppHeader } from "@/components/layout/app-header";

export default function ProductsPage() {
  return <AppHeader breadcrumb={[{ label: "Catálogo" }, { label: "Productos" }]} />;
}
