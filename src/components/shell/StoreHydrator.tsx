"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store";

export function StoreHydrator() {
  useEffect(() => {
    // Also marks as ready when storage is blocked or unreadable.
    void Promise.resolve(useAppStore.persist?.rehydrate()).finally(() => useAppStore.setState({ hydrated: true }));
    // Another tab saved: adopt its sessions, or this tab's next write would erase them.
    const sync = (event: StorageEvent) => {
      if (event.key === "divergeos" || event.key === null) void useAppStore.persist?.rehydrate();
    };
    addEventListener("storage", sync);
    return () => removeEventListener("storage", sync);
  }, []);
  return null;
}
