export const articleCounts = { select: {
  readers: { where: { viewed: true } },
  comments: { where: { approved: true } },
}} as const;
export function validReader(value: string | undefined) { return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value); }
export function commentBody(value: unknown) { return typeof value === 'string' && value.trim().length >= 2 && value.trim().length <= 1000 ? value.trim() : null; }
