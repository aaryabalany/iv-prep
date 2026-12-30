import { getProblemsByCategory } from '@/lib/problems';
import { ProblemList } from '@/components/ProblemList';

export default function Home() {
  const byCategory = getProblemsByCategory();
  return <ProblemList byCategory={byCategory} />;
}
