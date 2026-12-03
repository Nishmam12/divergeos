import { Suspense } from "react";
import { SessionFrame } from "@/components/shell/SessionFrame";
import { DEMO_SESSION_ID } from "@/data/demo";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: DEMO_SESSION_ID }, { id: "local" }];
}

export default async function SessionLayout({ children, params }: LayoutProps<"/app/session/[id]">) {
  const { id } = await params;
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading session…</p>}>
      <SessionFrame routeId={id}>{children}</SessionFrame>
    </Suspense>
  );
}
