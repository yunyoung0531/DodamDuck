import { renderHook, waitFor } from '@testing-library/react';

import { startToyScene } from '@/components/landing/toy-scene';
import { useToyPhysics } from '@/components/landing/useToyPhysics';

// matter-js는 jsdom에 없는 canvas 2D 컨텍스트가 필요해 장면 모듈을 통째로 바꾼다
vi.mock('@/components/landing/toy-scene', () => ({
  startToyScene: vi.fn(),
}));

function createContainerRef() {
  return { current: document.createElement('div') };
}

describe('useToyPhysics', () => {
  const stopScene = vi.fn();

  beforeEach(() => {
    stopScene.mockClear();
    vi.mocked(startToyScene).mockReset().mockReturnValue(stopScene);
  });

  it('enabled가 false면 장면을 시작하지 않는다', async () => {
    renderHook(() => useToyPhysics(createContainerRef(), false));

    await Promise.resolve();

    expect(startToyScene).not.toHaveBeenCalled();
  });

  it('움직임 줄이기가 켜져 있으면 enabled가 true여도 장면을 시작하지 않는다', async () => {
    vi.mocked(window.matchMedia).mockReturnValueOnce({
      matches: true,
    } as MediaQueryList);

    renderHook(() => useToyPhysics(createContainerRef(), true));
    await vi.dynamicImportSettled();

    expect(startToyScene).not.toHaveBeenCalled();
  });

  it('enabled가 true면 장면 모듈을 받은 뒤 컨테이너로 한 번 시작한다', async () => {
    const containerRef = createContainerRef();

    renderHook(() => useToyPhysics(containerRef, true));

    await waitFor(() => expect(startToyScene).toHaveBeenCalledTimes(1));
    expect(startToyScene).toHaveBeenCalledWith(containerRef.current);
  });

  it('장면을 시작한 뒤 언마운트하면 정리 함수를 부른다', async () => {
    const { unmount } = renderHook(() =>
      useToyPhysics(createContainerRef(), true)
    );
    await waitFor(() => expect(startToyScene).toHaveBeenCalledTimes(1));

    unmount();

    expect(stopScene).toHaveBeenCalledTimes(1);
  });

  it('장면 모듈을 받기 전에 언마운트하면 장면을 시작하지 않는다', async () => {
    const { unmount } = renderHook(() =>
      useToyPhysics(createContainerRef(), true)
    );

    unmount();
    await vi.dynamicImportSettled();

    expect(startToyScene).not.toHaveBeenCalled();
  });
});
