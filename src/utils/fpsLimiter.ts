export default function fpsLimiter(intervalMs = 100) {
  let last = 0;
  return () => {
    const now = Date.now();
    if (now - last >= intervalMs) {
      last = now;
      return true;
    }
    return false;
  };
}
