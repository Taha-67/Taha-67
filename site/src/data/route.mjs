// Start at the oldest week. Descend even columns and climb odd ones.
export function traversal(days, firstWeekday) {
  const weeks = [];
  for (const [index, day] of days.entries()) {
    const column = Math.floor((index + firstWeekday) / 7);
    (weeks[column] ??= []).push({ index, column, row: day.weekday });
  }
  return weeks.flatMap((week, index) => index % 2 ? week.reverse() : week);
}

export const stepMs = 55;
export const segments = 9;
// The head re-enters as the last segment leaves the final cell.
export const recoverySteps = segments - 2;
