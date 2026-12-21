/**
 * Mulberry32 Seeded Pseudo-Random Number Generator.
 * Provides deterministic pseudo-random sequences for repeatable puzzle generation and automated tests.
 */

export class PRNG {
  public readonly initialSeed: number;
  private state: number;

  constructor(seed: number = Date.now()) {
    this.initialSeed = seed >>> 0;
    this.state = this.initialSeed;
  }

  /**
   * Generates a 32-bit unsigned integer.
   */
  public nextInt32(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  /**
   * Returns a float in [0, 1).
   */
  public nextFloat(): number {
    return this.nextInt32() / 4294967296;
  }

  /**
   * Returns an integer in [min, max] inclusive.
   */
  public nextRange(min: number, max: number): number {
    if (min > max) [min, max] = [max, min];
    return min + Math.floor(this.nextFloat() * (max - min + 1));
  }

  /**
   * Alias for nextRange(min, max).
   */
  public nextInt(min: number, max: number): number {
    return this.nextRange(min, max);
  }

  /**
   * Returns a deterministic boolean from the Mulberry32 stream.
   */
  public nextBoolean(): boolean {
    return this.nextFloat() >= 0.5;
  }

  /**
   * Picks a random element from an array.
   */
  public choice<T>(array: readonly T[]): T {
    if (array.length === 0) throw new Error('Cannot pick from empty array');
    const idx = Math.floor(this.nextFloat() * array.length);
    return array[idx];
  }

  /**
   * Returns a shuffled copy of an array (Fisher-Yates).
   */
  public shuffle<T>(array: readonly T[]): T[] {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.nextFloat() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Picks N distinct random elements from an array.
   */
  public sample<T>(array: readonly T[], count: number): T[] {
    const shuffled = this.shuffle(array);
    return shuffled.slice(0, Math.min(count, array.length));
  }
}

/** Default shared global PRNG instance */
export const defaultPrng = new PRNG(1337);
