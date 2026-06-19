import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverable = false,
}) => {
  return (
    <div
      className={clsx(
        'bg-white rounded-card shadow-card p-6 transition-shadow duration-200',
        hoverable && 'hover:shadow-card-hover',
        className,
      )}
    >
      {children}
    </div>
  );
};
