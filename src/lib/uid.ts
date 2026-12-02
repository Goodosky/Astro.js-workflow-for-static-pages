/**
 * Unique id for wiring a trigger to its target (commandfor, popovertarget, aria-*).
 * A counter, not a random value, so the same source always builds the same HTML.
 */
let count = 0;
export const uid = (prefix = "id") => `${prefix}-${++count}`;
