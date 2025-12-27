import React from 'react';
import clsx from 'clsx';
import { DIFFICULTY_COLORS, DIFFICULTY_COLORS_DARK } from '../utils/constants';
import { useTheme } from '../contexts/ThemeContext';

interface DifficultyBadgeProps {
  difficulty: 'easy' | 'medium' | 'hard';
  className?: string;
}

const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ difficulty, className }) => {
  const { theme } = useTheme();
  
  const colorClasses = theme === 'dark' 
    ? DIFFICULTY_COLORS_DARK[difficulty]
    : DIFFICULTY_COLORS[difficulty];

  return (
    <span 
      className={clsx(
        'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border capitalize',
        colorClasses,
        className
      )}
    >
      {difficulty}
    </span>
  );
};

export default DifficultyBadge;