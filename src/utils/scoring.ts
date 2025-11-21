interface Point {
  x: number;
  y: number;
}

interface Line {
  start: Point;
  end: Point;
}

interface ScoreRating {
  rating: 'Perfect' | 'Good' | 'Fair' | 'Miss';
  multiplier: number;
}

interface CoinValue {
  type: 'gold' | 'silver';
  points: number;
}

interface ScoreBreakdown {
  goldPoints: number;
  silverPoints: number;
  multiplier: number;
  totalScore: number;
}

interface AggregateScoreResult {
  totalScore: number;
  goldCoins: number;
  silverCoins: number;
  multiplier: number;
  breakdown: ScoreBreakdown;
}

interface RealTimeScore {
  currentScore: number;
  currentRating: ScoreRating['rating'];
  currentMultiplier: number;
}

/**
 * Calculate the minimum distance from a point to a line segment
 * @param userPoint The user's current position
 * @param guideLine The guidance line (start and end points)
 * @returns The minimum distance
 */
export function calculateDistance(userPoint: Point, guideLine: Line): number {
  const { x: px, y: py } = userPoint;
  const { start: { x: x1, y: y1 }, end: { x: x2, y: y2 } } = guideLine;

  // Vector from start to end
  const dx = x2 - x1;
  const dy = y2 - y1;

  // Vector from start to point
  const dpx = px - x1;
  const dpy = py - y1;

  // Calculate the parameter t for the closest point on the line
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    // Line is actually a point
    return Math.sqrt(dpx * dpx + dpy * dpy);
  }

  let t = (dpx * dx + dpy * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));

  // Find the closest point on the line
  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;

  // Calculate distance
  const distX = px - closestX;
  const distY = py - closestY;

  return Math.sqrt(distX * distX + distY * distY);
}

/**
 * Determine the score rating and multiplier based on distance
 * @param distance The distance from user trajectory to guide line
 * @returns Object containing rating and multiplier
 */
export function getScoreRating(distance: number): ScoreRating {
  if (distance <= 5) {
    return { rating: 'Perfect', multiplier: 10 };
  } else if (distance <= 10) {
    return { rating: 'Good', multiplier: 3 };
  } else if (distance <= 15) {
    return { rating: 'Fair', multiplier: 1 };
  } else {
    return { rating: 'Miss', multiplier: 0 };
  }
}

/**
 * Calculate coin value based on Y position
 * @param yPosition The Y coordinate of the coin
 * @returns Object containing coin type and points
 */
export function calculateCoinValue(yPosition: number): CoinValue {
  if (yPosition > 20) {
    return { type: 'gold', points: 3 };
  } else {
    return { type: 'silver', points: 1 };
  }
}

/**
 * Aggregate score from user trajectory and guide line
 * @param userTrajectory Array of user position points
 * @param guideLine The guidance line
 * @param coins Array of coin Y positions
 * @returns Aggregated score with breakdown
 */
export function aggregateScore(
  userTrajectory: Point[],
  guideLine: Line,
  coins: number[]
): AggregateScoreResult {
  let totalMultiplier = 1;
  let goldCoins = 0;
  let silverCoins = 0;
  let baseScore = 0;

  // Calculate rating and multiplier for each point in trajectory
  if (userTrajectory.length > 0) {
    let maxMultiplier = 0;
    for (const point of userTrajectory) {
      const distance = calculateDistance(point, guideLine);
      const { multiplier } = getScoreRating(distance);
      maxMultiplier = Math.max(maxMultiplier, multiplier);
    }
    totalMultiplier = maxMultiplier;
  }

  // Calculate coin scores
  for (const coinY of coins) {
    const coinValue = calculateCoinValue(coinY);
    if (coinValue.type === 'gold') {
      goldCoins++;
      baseScore += coinValue.points;
    } else {
      silverCoins++;
      baseScore += coinValue.points;
    }
  }

  // Calculate total score with multiplier
  const totalScore = baseScore * totalMultiplier;

  const breakdown: ScoreBreakdown = {
    goldPoints: goldCoins * 3,
    silverPoints: silverCoins * 1,
    multiplier: totalMultiplier,
    totalScore
  };

  return {
    totalScore,
    goldCoins,
    silverCoins,
    multiplier: totalMultiplier,
    breakdown
  };
}

/**
 * Get real-time score information for a current point and set of coins
 * @param userPoint Current user position
 * @param guideLine The guidance line
 * @param coins Array of coin Y positions collected so far
 * @returns Real-time score information
 */
export function getRealTimeScore(
  userPoint: Point,
  guideLine: Line,
  coins: number[]
): RealTimeScore {
  const distance = calculateDistance(userPoint, guideLine);
  const ratingInfo = getScoreRating(distance);

  let coinScore = 0;
  for (const coinY of coins) {
    const coinValue = calculateCoinValue(coinY);
    coinScore += coinValue.points;
  }

  const currentScore = coinScore * ratingInfo.multiplier;

  return {
    currentScore,
    currentRating: ratingInfo.rating,
    currentMultiplier: ratingInfo.multiplier
  };
}
