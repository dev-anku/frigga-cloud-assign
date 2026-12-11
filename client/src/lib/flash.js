const FLASH_KEY = 'jobtrail.flash';

export function setFlash(message) {
  try {
    sessionStorage.setItem(FLASH_KEY, message);
  } catch {
    // Ignore storage failures.
  }
}

export function consumeFlash() {
  try {
    const message = sessionStorage.getItem(FLASH_KEY);
    if (message) {
      sessionStorage.removeItem(FLASH_KEY);
    }
    return message;
  } catch {
    return null;
  }
}
