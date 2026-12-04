export const DEFAULT_DEADLINE_DAYS = 3;
export function getDeadline(createdAt: Date, deadlineDays: number | null) {
  const days = deadlineDays ?? DEFAULT_DEADLINE_DAYS;
  return new Date(createdAt.getTime() + days * 24 * 60 * 60 * 1000);
}
export type PollWindow = { active: boolean; createdAt: Date; deadlineDays: number | null; dailyStartsAt?: Date | null; dailyEndsAt?: Date | null };
export function getPollDeadline(poll: Pick<PollWindow,'createdAt'|'deadlineDays'|'dailyEndsAt'>) {
  return poll.dailyEndsAt ?? getDeadline(poll.createdAt,poll.deadlineDays);
}
export function isPollScheduled(poll: Pick<PollWindow,'active'|'dailyStartsAt'>, now = new Date()) {
  return Boolean(poll.active && poll.dailyStartsAt && poll.dailyStartsAt > now);
}
export function isPollOpen(poll: PollWindow, now = new Date()) {
  return poll.active && !isPollScheduled(poll,now) && getPollDeadline(poll) > now;
}
