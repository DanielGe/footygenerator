"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { observer } from "mobx-react-lite";
import { getFabric } from "@/lib/fabric/fabricEngine";
import { useCanvasStore } from "@/lib/stores/useCanvasStore";

export const EditorCanvas = observer(() => {
  const store = useCanvasStore();
  const canvasId = "fabric-editor-canvas";
  const disposeRef = useRef<(() => void) | null>(null);
  const [viewport, setViewport] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useEffect(() => {
    const updateViewport = () => {
      if (typeof window === "undefined") return;
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => {
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const mount = async () => {
      const fabric = await getFabric();
      if (!isMounted) return;
      const canvas = new fabric.Canvas(canvasId, {
        width: 1080,
        height: 1080,
        backgroundColor: "#0f172a",
        preserveObjectStacking: true,
        selection: true
      });
      // Ensure wrapper/overlay canvases are transparent so edits are visible
      if (canvas.wrapperEl) {
        canvas.wrapperEl.style.backgroundColor = "transparent";
      }
      if ((canvas as any).upperCanvasEl) {
        (canvas as any).upperCanvasEl.style.backgroundColor = "transparent";
      }
      if ((canvas as any).lowerCanvasEl) {
        (canvas as any).lowerCanvasEl.style.backgroundColor = "transparent";
      }
      store.attachCanvas(canvas);

      disposeRef.current = () => {
        store.detachCanvas();
        canvas.dispose();
      };
    };

    void mount();

    return () => {
      isMounted = false;
      disposeRef.current?.();
    };
  }, [canvasId, store]);

  const gridStyle = useMemo(() => {
    if (!store.snapToGrid) return undefined;
    const size = store.gridSize;
    const color = "rgba(148, 163, 184, 0.08)";
    return {
      backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`
    } satisfies CSSProperties;
  }, [store.snapToGrid, store.gridSize]);

  const { displayWidth, displayHeight } = useMemo(() => {
    const width = Math.max(store.canvasWidth || 1080, 1);
    const height = Math.max(store.canvasHeight || 1080, 1);
    const aspectRatio = width / height;

    const viewportHeight = viewport.height || 900;
    const viewportWidth = viewport.width || 1440;

    const maxHeight = Math.max(360, Math.round(viewportHeight * 0.8));
    const maxAvailableWidth = Math.max(480, viewportWidth - 320 - 360 - 120);

    let targetHeight = Math.min(maxHeight, height);
    let targetWidth = targetHeight * aspectRatio;

    if (targetWidth > maxAvailableWidth) {
      targetWidth = maxAvailableWidth;
      targetHeight = targetWidth / aspectRatio;
    }

    targetWidth = Math.max(320, Math.round(targetWidth));
    targetHeight = Math.max(320, Math.round(targetHeight));

    return {
      displayWidth: targetWidth,
      displayHeight: targetHeight
    };
  }, [store.canvasWidth, store.canvasHeight, viewport.height, viewport.width]);

  useEffect(() => {
    if (displayWidth && displayHeight) {
      store.updateViewport(displayWidth, displayHeight);
    }
  }, [displayWidth, displayHeight, store]);

  return (
    <div className="flex flex-1 items-center justify-center bg-slate-900" style={gridStyle}>
      <div
        className="relative w-full max-w-full"
        style={{
          width: displayWidth,
          height: displayHeight,
          aspectRatio: `${Math.max(store.canvasWidth || 1080, 1)} / ${Math.max(store.canvasHeight || 1080, 1)}`
        }}
      >
        <canvas
          id={canvasId}
          className="h-full w-full rounded-2xl bg-slate-950 shadow-2xl shadow-pitch-900/40"
        />
      </div>
    </div>
  );
});
