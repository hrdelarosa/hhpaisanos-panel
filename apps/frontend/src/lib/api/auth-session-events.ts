export const UNAUTHORIZED_EVENT = "paisanos:unauthorized";

let sessionGeneration = 0;

export function getSessionGeneration(): number {
  return sessionGeneration;
}

export function advanceSessionGeneration(): number {
  sessionGeneration += 1;
  return sessionGeneration;
}

export function dispatchUnauthorized(generation: number): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<number>(UNAUTHORIZED_EVENT, { detail: generation }));
}
