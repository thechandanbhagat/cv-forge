/**
 * Calculate total years of experience from date ranges,
 * merging overlapping / contiguous roles so promotions and
 * concurrent jobs are not double-counted.
 */
export function calculateTotalExperience(
  experience: Array<{ startDate: string; endDate?: string }>
): number {
  if (!experience || experience.length === 0) {
    return 0;
  }

  const ranges: Array<{ start: number; end: number }> = [];

  for (const exp of experience) {
    const startDate = new Date(exp.startDate);
    const endDate = exp.endDate ? new Date(exp.endDate) : new Date();

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      continue;
    }

    const start = startDate.getTime();
    const end = Math.max(start, endDate.getTime());
    ranges.push({ start, end });
  }

  if (ranges.length === 0) {
    return 0;
  }

  ranges.sort((a, b) => a.start - b.start);

  const merged: Array<{ start: number; end: number }> = [{ ...ranges[0] }];
  for (let i = 1; i < ranges.length; i++) {
    const last = merged[merged.length - 1];
    const current = ranges[i];

    if (current.start <= last.end) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }

  let totalMonths = 0;
  for (const range of merged) {
    const start = new Date(range.start);
    const end = new Date(range.end);
    const months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth());
    totalMonths += Math.max(0, months);
  }

  return Math.max(1, Math.round(totalMonths / 12));
}
