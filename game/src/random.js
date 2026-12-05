// A small seeded random number generator (mulberry32): the same seed deals the same board,
// which is what makes the screenshot scenes repeatable.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [0, max) from a random source. */
export function nextInt(random, max) {
  return Math.floor(random() * max);
}

/** One item of `list`, picked with the random source. */
export function pick(random, list) {
  return list[nextInt(random, list.length)];
}

/** A shuffled copy of `list` (the original is left alone). */
export function shuffled(random, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = nextInt(random, i + 1);
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}
