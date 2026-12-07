import { CalibrationBucket, CalibrationMetrics, Decision, DecisionStatus } from './types';

export function getDecisionStatus(decision: Decision, todayISO = new Date().toISOString().split('T')[0]): DecisionStatus {
  if (decision.review) return 'reviewed';
  if (decision.reviewDate <= todayISO) return 'due';
  return 'pending';
}

export function getDaysDelta(reviewDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(reviewDate + 'T00:00:00');
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeCalibrationMetrics(decisions: Decision[]): CalibrationMetrics {
  const todayISO = new Date().toISOString().split('T')[0];
  const resolved = decisions.filter((d) => Boolean(d.review));
  const dueCount = decisions.filter((d) => getDecisionStatus(d, todayISO) === 'due').length;
  const pendingCount = decisions.filter((d) => getDecisionStatus(d, todayISO) === 'pending').length;

  const bucketDefs = [
    { label: '50–59%', min: 50, max: 59 },
    { label: '60–69%', min: 60, max: 69 },
    { label: '70–79%', min: 70, max: 79 },
    { label: '80–89%', min: 80, max: 89 },
    { label: '90–99%', min: 90, max: 99 },
  ];

  const buckets: CalibrationBucket[] = bucketDefs.map((def) => {
    const items = resolved.filter((d) => d.confidence >= def.min && d.confidence <= def.max);
    if (items.length === 0) {
      return { ...def, count: 0, avgConfidence: (def.min + def.max) / 2, actualRate: 0 };
    }
    const avgConfidence = items.reduce((sum, d) => sum + d.confidence, 0) / items.length;
    const hits = items.filter((d) => d.review?.outcomeOccurred).length;
    const actualRate = (hits / items.length) * 100;
    return {
      ...def,
      count: items.length,
      avgConfidence: Number(avgConfidence.toFixed(1)),
      actualRate: Number(actualRate.toFixed(1)),
    };
  });

  if (resolved.length === 0) {
    return {
      resolvedCount: 0,
      pendingCount,
      dueCount,
      brierScore: null,
      brierRating: 'Insufficient Data',
      avgConfidence: 0,
      actualHitRate: 0,
      biasDelta: 0,
      buckets,
    };
  }

  // Brier Score: mean((p - o)^2), lower is better (0.000 = perfect, 0.250 = pure 50% guessing)
  const brierSum = resolved.reduce((sum, d) => {
    const p = d.confidence / 100;
    const o = d.review!.outcomeOccurred ? 1 : 0;
    return sum + Math.pow(p - o, 2);
  }, 0);

  const brierScore = Number((brierSum / resolved.length).toFixed(3));
  const avgConfidence = Number(
    (resolved.reduce((sum, d) => sum + d.confidence, 0) / resolved.length).toFixed(1)
  );
  const actualHitRate = Number(
    ((resolved.filter((d) => d.review!.outcomeOccurred).length / resolved.length) * 100).toFixed(1)
  );

  let brierRating: CalibrationMetrics['brierRating'] = 'Calibrated';
  if (resolved.length < 3) brierRating = 'Insufficient Data';
  else if (brierScore <= 0.14) brierRating = 'Sharp';
  else if (brierScore > 0.22) brierRating = 'Noisy';

  return {
    resolvedCount: resolved.length,
    pendingCount,
    dueCount,
    brierScore,
    brierRating,
    avgConfidence,
    actualHitRate,
    biasDelta: Number((avgConfidence - actualHitRate).toFixed(1)),
    buckets,
  };
}