"use client";

// Catches a crashed screen. The header stays, because it sits outside this boundary.
import { Button, EmptyState } from "@/components/ui";
import { useAppStore } from "@/store";

export default function AppError() {
  return (
    <EmptyState
      title="This screen could not be shown"
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="primary"
            onClick={() => {
              useAppStore.getState().resetDemo();
              window.location.reload();
            }}
          >
            Reset demo
          </Button>
          <Button
            onClick={() => {
              localStorage.removeItem("divergeos");
              window.location.reload();
            }}
          >
            Clear saved data
          </Button>
        </div>
      }
    >
      Reset the demo first. Clearing saved data also deletes the sessions you created in this browser.
    </EmptyState>
  );
}
