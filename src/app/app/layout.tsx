import { AppHeader } from "@/components/shell/AppHeader";
import { StoreHydrator } from "@/components/shell/StoreHydrator";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <StoreHydrator />
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </>
  );
}
