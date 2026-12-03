import { useEffect, useSyncExternalStore, type RefObject } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

/**
 * @description `enabled`일 때 물리 장면 코드를 받아 `containerRef` 안에서 시작합니다.
 *
 * @remarks
 * 하이드레이션 첫 렌더에서는 `usePrefersReducedMotion`이 항상 false라 `enabled`가 true로 들어옵니다. 그 값만 믿으면 움직임 줄이기를 켠 사용자도 `matter-js`를 받으므로, effect 안에서 미디어 쿼리를 한 번 더 확인합니다.
 * @internal
 */
export function useToyPhysics(
  containerRef: RefObject<HTMLDivElement | null>,
  enabled: boolean
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let cancelled = false;
    let stopScene: (() => void) | undefined;

    import('./toy-scene').then(
      ({ startToyScene }) => {
        if (cancelled) return;
        stopScene = startToyScene(container);
      },
      () => {
        // 장식용 효과라 청크를 받지 못해도 제목과 버튼은 그대로 쓸 수 있습니다. 장난감 없이 둡니다.
      }
    );

    return () => {
      cancelled = true;
      stopScene?.();
    };
  }, [containerRef, enabled]);
}
