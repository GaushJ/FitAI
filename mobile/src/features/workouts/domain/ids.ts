/**
 * Random unique id (UUID v4 format) for workouts, sets, routines and custom exercises.
 * Hermes has no `crypto.randomUUID`, and these ids only need to be unique per user,
 * so Math.random is enough here (web uses crypto.randomUUID).
 */
export const createId = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
