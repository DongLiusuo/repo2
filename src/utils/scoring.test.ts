import {
  calculateDistance,
  getScoreRating,
  calculateCoinValue,
  aggregateScore,
  getRealTimeScore
} from './scoring';

describe('Scoring Utils', () => {
  describe('calculateDistance', () => {
    it('should calculate distance from point to line segment', () => {
      const point = { x: 0, y: 0 };
      const line = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      
      const distance = calculateDistance(point, line);
      expect(Math.abs(distance - 5)).toBeLessThan(0.01);
    });

    it('should calculate distance for perpendicular point', () => {
      const point = { x: 5, y: 0 };
      const line = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      
      const distance = calculateDistance(point, line);
      expect(Math.abs(distance - 5)).toBeLessThan(0.01);
    });

    it('should return 0 distance when point is on line', () => {
      const point = { x: 5, y: 5 };
      const line = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      
      const distance = calculateDistance(point, line);
      expect(Math.abs(distance - 0)).toBeLessThan(0.01);
    });

    it('should calculate distance to line endpoints correctly', () => {
      const point = { x: -1, y: 0 };
      const line = { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } };
      
      const distance = calculateDistance(point, line);
      expect(Math.abs(distance - 1)).toBeLessThan(0.01);
    });

    it('should handle line that is a single point', () => {
      const point = { x: 3, y: 4 };
      const line = { start: { x: 0, y: 0 }, end: { x: 0, y: 0 } };
      
      const distance = calculateDistance(point, line);
      expect(Math.abs(distance - 5)).toBeLessThan(0.01);
    });

    it('should work with diagonal lines', () => {
      const point = { x: 0, y: 0 };
      const line = { start: { x: 0, y: 0 }, end: { x: 3, y: 4 } };
      
      const distance = calculateDistance(point, line);
      expect(Math.abs(distance - 0)).toBeLessThan(0.01);
    });
  });

  describe('getScoreRating', () => {
    it('should return Perfect rating for distance <= 5', () => {
      const result = getScoreRating(3);
      expect(result.rating).toBe('Perfect');
      expect(result.multiplier).toBe(10);
    });

    it('should return Perfect rating for distance = 5', () => {
      const result = getScoreRating(5);
      expect(result.rating).toBe('Perfect');
      expect(result.multiplier).toBe(10);
    });

    it('should return Good rating for 5 < distance <= 10', () => {
      const result = getScoreRating(7);
      expect(result.rating).toBe('Good');
      expect(result.multiplier).toBe(3);
    });

    it('should return Good rating for distance = 10', () => {
      const result = getScoreRating(10);
      expect(result.rating).toBe('Good');
      expect(result.multiplier).toBe(3);
    });

    it('should return Fair rating for 10 < distance <= 15', () => {
      const result = getScoreRating(12);
      expect(result.rating).toBe('Fair');
      expect(result.multiplier).toBe(1);
    });

    it('should return Fair rating for distance = 15', () => {
      const result = getScoreRating(15);
      expect(result.rating).toBe('Fair');
      expect(result.multiplier).toBe(1);
    });

    it('should return Miss rating for distance > 15', () => {
      const result = getScoreRating(20);
      expect(result.rating).toBe('Miss');
      expect(result.multiplier).toBe(0);
    });
  });

  describe('calculateCoinValue', () => {
    it('should return gold coin for Y > 20', () => {
      const result = calculateCoinValue(21);
      expect(result.type).toBe('gold');
      expect(result.points).toBe(3);
    });

    it('should return gold coin for Y = 25', () => {
      const result = calculateCoinValue(25);
      expect(result.type).toBe('gold');
      expect(result.points).toBe(3);
    });

    it('should return silver coin for Y = 20', () => {
      const result = calculateCoinValue(20);
      expect(result.type).toBe('silver');
      expect(result.points).toBe(1);
    });

    it('should return silver coin for Y < 20', () => {
      const result = calculateCoinValue(10);
      expect(result.type).toBe('silver');
      expect(result.points).toBe(1);
    });

    it('should return silver coin for Y = 0', () => {
      const result = calculateCoinValue(0);
      expect(result.type).toBe('silver');
      expect(result.points).toBe(1);
    });
  });

  describe('aggregateScore', () => {
    it('should calculate total score with no coins', () => {
      const trajectory = [{ x: 5, y: 5 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins: number[] = [];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.totalScore).toBe(0);
      expect(result.goldCoins).toBe(0);
      expect(result.silverCoins).toBe(0);
      expect(result.multiplier).toBe(10);
    });

    it('should calculate total score with gold coins', () => {
      const trajectory = [{ x: 5, y: 5 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25, 30];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.goldCoins).toBe(2);
      expect(result.silverCoins).toBe(0);
      expect(result.breakdown.goldPoints).toBe(6);
      expect(result.breakdown.silverPoints).toBe(0);
      expect(result.totalScore).toBe(6 * 10);
      expect(result.multiplier).toBe(10);
    });

    it('should calculate total score with silver coins', () => {
      const trajectory = [{ x: 5, y: 5 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [10, 15, 20];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.goldCoins).toBe(0);
      expect(result.silverCoins).toBe(3);
      expect(result.breakdown.goldPoints).toBe(0);
      expect(result.breakdown.silverPoints).toBe(3);
      expect(result.totalScore).toBe(3 * 10);
      expect(result.multiplier).toBe(10);
    });

    it('should calculate total score with mixed coins', () => {
      const trajectory = [{ x: 5, y: 5 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [10, 25, 30];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.goldCoins).toBe(2);
      expect(result.silverCoins).toBe(1);
      expect(result.breakdown.goldPoints).toBe(6);
      expect(result.breakdown.silverPoints).toBe(1);
      expect(result.totalScore).toBe((6 + 1) * 10);
      expect(result.multiplier).toBe(10);
    });

    it('should apply correct multiplier for Good rating', () => {
      const trajectory = [{ x: 5, y: 12 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.multiplier).toBe(3);
      expect(result.totalScore).toBe(3 * 3);
    });

    it('should apply correct multiplier for Fair rating', () => {
      const trajectory = [{ x: 5, y: 18 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.multiplier).toBe(1);
      expect(result.totalScore).toBe(3 * 1);
    });

    it('should apply zero multiplier for Miss rating', () => {
      const trajectory = [{ x: 5, y: 25 }];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.multiplier).toBe(0);
      expect(result.totalScore).toBe(0);
    });

    it('should use maximum multiplier when trajectory has multiple points', () => {
      const trajectory = [
        { x: 5, y: 25 },
        { x: 5, y: 2 }
      ];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.multiplier).toBe(10);
      expect(result.totalScore).toBe(3 * 10);
    });

    it('should handle empty trajectory', () => {
      const trajectory: any[] = [];
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = aggregateScore(trajectory, guideLine, coins);
      
      expect(result.multiplier).toBe(1);
      expect(result.totalScore).toBe(3 * 1);
    });
  });

  describe('getRealTimeScore', () => {
    it('should calculate real-time score with Perfect rating', () => {
      const point = { x: 5, y: 5 };
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25, 30];

      const result = getRealTimeScore(point, guideLine, coins);
      
      expect(result.currentRating).toBe('Perfect');
      expect(result.currentMultiplier).toBe(10);
      expect(result.currentScore).toBe(6 * 10);
    });

    it('should calculate real-time score with Good rating', () => {
      const point = { x: 5, y: 12 };
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = getRealTimeScore(point, guideLine, coins);
      
      expect(result.currentRating).toBe('Good');
      expect(result.currentMultiplier).toBe(3);
      expect(result.currentScore).toBe(3 * 3);
    });

    it('should calculate real-time score with Miss rating', () => {
      const point = { x: 5, y: 25 };
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins = [25];

      const result = getRealTimeScore(point, guideLine, coins);
      
      expect(result.currentRating).toBe('Miss');
      expect(result.currentMultiplier).toBe(0);
      expect(result.currentScore).toBe(0);
    });

    it('should handle empty coins', () => {
      const point = { x: 5, y: 5 };
      const guideLine = { start: { x: 0, y: 5 }, end: { x: 10, y: 5 } };
      const coins: number[] = [];

      const result = getRealTimeScore(point, guideLine, coins);
      
      expect(result.currentRating).toBe('Perfect');
      expect(result.currentScore).toBe(0);
    });
  });

  describe('Distance algorithm accuracy', () => {
    it('should have accurate distance calculations', () => {
      const testCases = [
        {
          point: { x: 0, y: 1 },
          line: { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } },
          expected: 1
        },
        {
          point: { x: 1, y: 1 },
          line: { start: { x: 0, y: 0 }, end: { x: 2, y: 0 } },
          expected: 1
        },
        {
          point: { x: 3, y: 4 },
          line: { start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
          expected: 5
        }
      ];

      for (const tc of testCases) {
        const distance = calculateDistance(tc.point, tc.line);
        expect(Math.abs(distance - tc.expected)).toBeLessThan(1);
      }
    });
  });
});
