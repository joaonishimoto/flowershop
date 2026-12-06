export const MODE_STORAGE_KEY = "flowershop:mode";

/**
 * Runs before first paint (inlined in <head>) so the page never flashes the
 * wrong mode. Saved choice wins; otherwise the system preference decides.
 */
export const modeInitScript = `(function(){try{var m=localStorage.getItem(${JSON.stringify(
  MODE_STORAGE_KEY,
)});if(m!=="light"&&m!=="dark"){m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.mode=m}catch(e){}})()`;
