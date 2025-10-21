import { ThreePaneLayout } from '@/components/ThreePaneLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function Home() {
  return (
    <div className="stratosphere-theme min-h-screen">
      <ErrorBoundary>
        <ThreePaneLayout />
      </ErrorBoundary>
    </div>
  );
}
