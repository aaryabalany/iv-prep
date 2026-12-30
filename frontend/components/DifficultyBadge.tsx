import { Difficulty } from '@/lib/types';

const colors: Record<Difficulty, string> = {
  Easy: 'text-green-400',
  Medium: 'text-yellow-400',
  Hard: 'text-red-400',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`text-xs font-semibold ${colors[difficulty]}`}>
      {difficulty}
    </span>
  );
}
