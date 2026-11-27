export type SlaLevel = 'Critical' | 'High' | 'Medium' | 'Low';

// SLA deadlines in hours — extend ComplaintPriority with Critical tier
export const SLA_HOURS: Record<SlaLevel, number> = {
  Critical: 4,
  High: 12,
  Medium: 24,
  Low: 48,
};

// Map existing ComplaintPriority → SlaLevel
export const PRIORITY_TO_SLA: Record<string, SlaLevel> = {
  High: 'High',
  Medium: 'Medium',
  Low: 'Low',
};

export function computeSlaDeadline(priority: string | undefined): Date | undefined {
  if (!priority) return undefined;
  const level = PRIORITY_TO_SLA[priority];
  if (!level) return undefined;
  const deadline = new Date();
  deadline.setTime(deadline.getTime() + SLA_HOURS[level] * 60 * 60 * 1000);
  return deadline;
}

export function isOverdue(slaDeadline: Date | undefined, status: string): boolean {
  if (!slaDeadline || status === 'Resolved') return false;
  return new Date() > slaDeadline;
}
