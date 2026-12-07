export type DecisionCategory = 'Career' | 'Finance' | 'Product' | 'Strategy' | 'Personal';

export type DecisionStatus = 'pending' | 'due' | 'reviewed';

export interface DecisionReview {
  outcomeOccurred: boolean;
  reflection: string;
  reviewedAt: string;
}

export interface Decision {
  id: string;
  title: string;
  reasoning: string;
  predictedOutcome: string;
  confidence: number; // 50 to 99
  category: DecisionCategory;
  reviewDate: string; // YYYY-MM-DD
  createdAt: string;  // ISO timestamp
  reviewToken: string;
  review?: DecisionReview;
}

export interface CalibrationBucket {
  label: string;       // e.g., "70–79%"
  min: number;
  max: number;
  count: number;
  avgConfidence: number; // 50 - 99
  actualRate: number;    // 0 - 100
}

export interface CalibrationMetrics {
  resolvedCount: number;
  pendingCount: number;
  dueCount: number;
  brierScore: number | null;
  brierRating: 'Sharp' | 'Calibrated' | 'Noisy' | 'Insufficient Data';
  avgConfidence: number;
  actualHitRate: number;
  biasDelta: number; // positive = overconfident, negative = underconfident
  buckets: CalibrationBucket[];
}