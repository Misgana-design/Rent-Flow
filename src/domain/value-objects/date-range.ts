// Pure domain file: NO Next.js, React, or Supabase imports allowed here.

export class DateRange {
  readonly start: Date;
  readonly end: Date;

  constructor(start: Date, end: Date) {
    // Normalize to copies so external code mutating a Date won't break this object
    const startCopy = new Date(start.getTime());
    const endCopy = new Date(end.getTime());

    if (Number.isNaN(startCopy.getTime()) || Number.isNaN(endCopy.getTime())) {
      throw new Error("DateRange requires valid start and end dates.");
    }

    // Domain invariant: end cannot be before start
    if (endCopy.getTime() < startCopy.getTime()) {
      throw new Error("DateRange end date cannot be before start date.");
    }

    this.start = startCopy;
    this.end = endCopy;
  }

  // Two ranges [A_start, A_end] and [B_start, B_end] overlap
  // when each starts on or before the other ends.
  overlaps(other: DateRange): boolean {
    return (
      this.start.getTime() <= other.end.getTime() &&
      other.start.getTime() <= this.end.getTime()
    );
  }
}
