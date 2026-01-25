import { determineTier, maxPathsForTier, platformFeeBps, tokensToNextTier, classifyCongestion } from '../src/utils';

describe('Tier System', () => {
  test('determineTier returns Surface for 0 balance', () => {
    expect(determineTier(0)).toBe('Surface');
  });

  test('determineTier returns Drift for 1000 balance', () => {
    expect(determineTier(1000)).toBe('Drift');
  });

  test('determineTier returns Deep for 10000 balance', () => {
    expect(determineTier(10_000)).toBe('Deep');
  });

  test('determineTier returns Abyss for 100000 balance', () => {
    expect(determineTier(100_000)).toBe('Abyss');
  });

  test('determineTier returns Drift for 5000 balance', () => {
    expect(determineTier(5000)).toBe('Drift');
  });

  test('maxPathsForTier returns correct path counts', () => {
    expect(maxPathsForTier('Surface')).toBe(1);
    expect(maxPathsForTier('Drift')).toBe(2);
    expect(maxPathsForTier('Deep')).toBe(3);
    expect(maxPathsForTier('Abyss')).toBe(3);
  });

  test('platformFeeBps returns correct fee basis points', () => {
    expect(platformFeeBps('Surface')).toBe(10);
    expect(platformFeeBps('Drift')).toBe(5);
    expect(platformFeeBps('Deep')).toBe(1);
    expect(platformFeeBps('Abyss')).toBe(0);
  });

  test('tokensToNextTier calculates remaining tokens', () => {
    expect(tokensToNextTier(500)).toBe(500);
    expect(tokensToNextTier(1000)).toBe(9000);
    expect(tokensToNextTier(10_000)).toBe(90_000);
    expect(tokensToNextTier(100_000)).toBe(0);
  });
});

describe('Congestion Classification', () => {
  test('classifyCongestion returns low for small fees', () => {
    expect(classifyCongestion(500)).toBe('low');
  });

  test('classifyCongestion returns medium for moderate fees', () => {
    expect(classifyCongestion(5000)).toBe('medium');
  });

  test('classifyCongestion returns high for large fees', () => {
    expect(classifyCongestion(50_000)).toBe('high');
  });

  test('classifyCongestion returns critical for extreme fees', () => {
    expect(classifyCongestion(200_000)).toBe('critical');
  });
});
