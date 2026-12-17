/** Bladeren door de stellingen van een puzzel. `null` is de actuele stelling: alleen daar kun je zetten. */
export function browseTo(target: number, count: number): number | null {
  return target >= count - 1 ? null : Math.max(0, target)
}

/** Waar een toets naartoe bladert; undefined als de toets niets met bladeren te maken heeft. */
export function keyTarget(key: string, at: number, count: number): number | undefined {
  return ({ ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 } as Record<string, number>)[key]
}

/** Zetten kan alleen in de actuele stelling, als de puzzel op een zet wacht. */
export const canMove = (view: number | null, phase: string) => view === null && phase === 'solve'
