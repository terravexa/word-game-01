// A tiny seeded random source (mulberry32) so a ?seed= run always deals the same letters.
// One job: deterministic randomness for the grid and the shot autopilot.
export function createRandom(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(n) {
      return Math.floor(this.next() * n);
    },
    pick(str) {
      return str.charAt(this.int(str.length));
    },
  };
}
