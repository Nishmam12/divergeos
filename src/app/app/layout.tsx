import { AppHeader } from "@/components/shell/AppHeader";
import { StoreHydrator } from "@/components/shell/StoreHydrator";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <StoreHydrator />
      <AppHeader />
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-6 pb-24 sm:px-7 print:pb-0">{children}</main>
    </>
  );
}
