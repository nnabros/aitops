import { ThreePaneLayout } from '@/components/ThreePaneLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function Home() {
  return (
    <ErrorBoundary>
      <ThreePaneLayout />
    </ErrorBoundary>
  );
}
