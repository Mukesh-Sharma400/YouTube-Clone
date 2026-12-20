// Storage can be turned off in the browser, and the app should still work then
export function readSaved(name) {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}

export function save(name, value) {
  try {
    localStorage.setItem(name, value);
  } catch {
    // It just won't be remembered next time
  }
}
