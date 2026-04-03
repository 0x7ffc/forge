export interface WorkItem {
  id: string;
  title: string;
  description: string;
  status: string;
  labels: string[];
  metadata: Record<string, unknown>;
  source: string;
}
