/** Client-side memo of the shared-password gate so navigations don't re-check the server. */
let unlocked = false;
export const getUnlockedCache = () => unlocked;
export const setUnlockedCache = (v: boolean) => { unlocked = v; };
export const resetUnlockedCache = () => { unlocked = false; };
