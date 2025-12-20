export function checkStatus(lastSeen) {
  const FIVE_MIN = 1000 * 60 * 5;
  return Date.now() < new Date(lastSeen).getTime() + FIVE_MIN;
}
