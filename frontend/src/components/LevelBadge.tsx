interface Props {
  level: number;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
};

const levelColors = [
  '',
  'bg-gray-200 text-gray-700',      // Lv 1
  'bg-sky-200 text-sky-800',         // Lv 2
  'bg-sky-300 text-sky-900',         // Lv 3
  'bg-blue-400 text-white',          // Lv 4
  'bg-indigo-400 text-white',        // Lv 5
  'bg-purple-500 text-white',        // Lv 6
  'bg-amber-400 text-amber-900',     // Lv 7
];

export default function LevelBadge({ level, size = 'md' }: Props) {
  return (
    <div
      className={`
        ${sizeClasses[size]}
        ${levelColors[level] || 'bg-gray-200 text-gray-700'}
        rounded-full flex items-center justify-center font-bold
      `}
      title={`Level ${level}`}
    >
      {level}
    </div>
  );
}