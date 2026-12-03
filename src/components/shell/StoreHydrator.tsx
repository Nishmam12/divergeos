"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store";

export function StoreHydrator() {
  useEffect(() => {
    // Also marks as ready when storage is blocked or unreadable.
    void Promise.resolve(useAppStore.persist?.rehydrate()).finally(() => useAppStore.setState({ hydrated: true }));
  }, []);
  return null;
}
