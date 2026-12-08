import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { INITIAL_DECISIONS } from '@/lib/mockData';
import { TokenizedReviewClient } from './TokenizedReviewClient';

export function generateStaticParams() {
  return INITIAL_DECISIONS.map((d) => ({ token: d.reviewToken }));
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const decision = INITIAL_DECISIONS.find((d) => d.reviewToken === token);
  if (!decision) {
    return { title: 'Invalid Review Link | Calibrate' };
  }
  return {
    title: `Review: ${decision.title} | Calibrate`,
    description: `Grade your prediction: ${decision.predictedOutcome}`,
  };
}

export default async function TokenizedReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const decision = INITIAL_DECISIONS.find((d) => d.reviewToken === token);

  if (!decision) {
    notFound();
  }

  return <TokenizedReviewClient initialDecision={decision} token={token} />;
}