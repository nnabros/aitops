'use client';

import { useDataLensesStore, DataSource } from '@/stores/useDataLensesStore';
import { clsx } from 'clsx';

interface PlaceholderFieldProps {
  source: DataSource;
  children: React.ReactNode;
  placeholder?: string;
  className?: string;
}

export function PlaceholderField({ 
  source, 
  children, 
  placeholder, 
  className 
}: PlaceholderFieldProps) {
  const { sources } = useDataLensesStore();
  const isActive = sources[source];

  if (isActive) {
    return <>{children}</>;
  }

  const defaultPlaceholder = `— from ${source} (off)`;

  return (
    <span className={clsx('text-gray-400 italic', className)}>
      {placeholder || defaultPlaceholder}
    </span>
  );
}

