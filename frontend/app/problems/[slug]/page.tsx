import { getProblem, getAllSlugs } from '@/lib/problems';
import { notFound } from 'next/navigation';
import { ProblemShell } from './problem-shell';

export async function generateStaticParams() {
  return getAllSlugs().map(slug => ({ slug }));
}

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) notFound();

  return <ProblemShell problem={problem} />;
}
