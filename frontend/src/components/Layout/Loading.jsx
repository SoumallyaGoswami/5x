export default function Loading({ size = 'md' }) {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  };
  return (
    <div
      className={`animate-spin rounded-full border-primary-200 border-t-primary-600 dark:border-primary-800 dark:border-t-primary-400 ${sizeClasses[size]}`}
      role="status"
      aria-label="Loading"
    />
  );
}
