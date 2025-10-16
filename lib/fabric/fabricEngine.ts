import type { FabricObject } from "fabric";

let fabricModule: typeof import("fabric") | null = null;

export async function getFabric() {
  if (!fabricModule) {
    fabricModule = await import("fabric");
  }
  return (fabricModule as any).fabric ?? fabricModule;
}

export type FabricEngineConfig = {
  canvasId: string;
  width?: number;
  height?: number;
  backgroundColor?: string;
};

export class FabricEngine {
  canvas: import("fabric").Canvas | null = null;

  constructor(private readonly config: FabricEngineConfig) {}

  async mount() {
    if (typeof window === "undefined") return;
    const fabric = await getFabric();
    this.canvas = new fabric.Canvas(this.config.canvasId, {
      width: this.config.width ?? 1080,
      height: this.config.height ?? 1080,
      backgroundColor: this.config.backgroundColor ?? "#0f172a",
      preserveObjectStacking: true
    });
  }

  dispose() {
    this.canvas?.dispose();
    this.canvas = null;
  }

  async loadFromJSON(json: ReturnType<import("fabric").Canvas["toJSON"]>) {
    if (!this.canvas) throw new Error("Fabric canvas not initialized");
    this.canvas.loadFromJSON(json, () => this.canvas?.renderAll());
  }

  add(object: FabricObject) {
    if (!this.canvas) throw new Error("Fabric canvas not initialized");
    this.canvas.add(object);
    this.canvas.setActiveObject(object);
    this.canvas.renderAll();
  }
}
