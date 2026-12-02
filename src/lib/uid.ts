/** Unique id for wiring a trigger to its target (commandfor, popovertarget, aria-*). */
export const uid = (prefix = "id") => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
