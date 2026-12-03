const CLUSTER_COLORS = [
  "var(--color-cluster-1)",
  "var(--color-cluster-2)",
  "var(--color-cluster-3)",
  "var(--color-cluster-4)",
];

/** Color follows the cluster's place in the session, so it never changes with filters. */
export function clusterColor(clusters: { id: string }[], clusterId: string | undefined): string {
  const index = clusters.findIndex((c) => c.id === clusterId);
  return CLUSTER_COLORS[index] ?? "var(--color-cluster-other)";
}
