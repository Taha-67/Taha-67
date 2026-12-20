// Enter on the most recent week. Reverse each successive column at its edge.
export function traversal(days, firstWeekday) {
  const weeks = [];
  for (const [index, day] of days.entries()) {
    const column = Math.floor((index + firstWeekday) / 7);
    (weeks[column] ??= []).push({ index, column, row: day.weekday });
  }
  return weeks.reverse().flatMap((week, index) => index % 2 ? week : week.reverse());
}

export const stepMs = 75;
export const segments = 9;
export const recoverySteps = 18;
