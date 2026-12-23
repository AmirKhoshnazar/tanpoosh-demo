'use client';

import dynamic from 'next/dynamic';
import type { GarmentSceneProps } from './GarmentScene';

const GarmentScene = dynamic(() => import('./GarmentScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-accent" />
        <span className="text-xs font-medium">در حال آماده‌سازی نمای سه‌بعدی…</span>
      </div>
    </div>
  ),
});

export type GarmentViewerProps = GarmentSceneProps;

export default function GarmentViewer(props: GarmentViewerProps) {
  return <GarmentScene {...props} />;
}
