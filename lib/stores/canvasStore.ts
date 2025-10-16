"use client";

import { makeAutoObservable, runInAction } from "mobx";
import { getFabric } from "@/lib/fabric/fabricEngine";
import type { TemplateField } from "@/lib/types/templates";

export type LayerMeta = {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
};

export type TemplatePayload = {
  name: string;
  layers: CanvasSnapshot;
  width?: number | null;
  height?: number | null;
};

type CanvasSnapshot = ReturnType<import("fabric").Canvas["toJSON"]>;

type AnimationOptions = {
  direction?: "left" | "right" | "up" | "down";
  distance?: number;
  duration?: number;
};

const CUSTOM_PROPS = ["footyId", "name", "metadata"] as const;

function generateId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

function ensureObjectId(object: import("fabric").Object) {
  const existing = object.get("footyId") as string | undefined;
  if (existing) return existing;
  const nextId = generateId();
  object.set("footyId", nextId);
  return nextId;
}

export class CanvasStore {
  canvas: import("fabric").Canvas | null = null;
  layers: LayerMeta[] = [];
  selectedIds: string[] = [];
  history: CanvasSnapshot[] = [];
  future: CanvasSnapshot[] = [];
  isHydrating = false;
  snapToGrid = true;
  gridSize = 40;
  currentTemplateFields: TemplateField[] = [];
  templateValues: Record<string, unknown> = {};
  canvasWidth = 1080;
  canvasHeight = 1080;
  viewportWidth = 0;
  viewportHeight = 0;
  currentZoom = 1;

  constructor() {
    makeAutoObservable(this, { canvas: false, isHydrating: false });
  }

  attachCanvas(canvas: import("fabric").Canvas) {
    if (this.canvas && this.canvas !== canvas) {
      this.detachCanvas();
    }

    this.canvas = canvas;
    this.registerCanvasEvents();
    this.refreshLayers();
    this.pushHistory();
    this.canvas.on("object:moving", this.handleObjectMoving);
    this.canvasWidth = canvas.getWidth() ?? this.canvasWidth;
    this.canvasHeight = canvas.getHeight() ?? this.canvasHeight;
    this.applyViewportTransform();
  }

  detachCanvas() {
    if (!this.canvas) return;
    this.canvas.off("object:moving", this.handleObjectMoving);
    this.canvas.off("object:added");
    this.canvas.off("object:modified");
    this.canvas.off("object:removed");
    this.canvas.off("selection:created");
    this.canvas.off("selection:updated");
    this.canvas.off("selection:cleared");
  }

  refreshLayers() {
    if (!this.canvas) return;
    const objects = this.canvas.getObjects();
    this.layers = objects
      .filter((object) => !(object as unknown as { excludeFromExport?: boolean }).excludeFromExport)
      .map((object, index) => {
        const id = ensureObjectId(object);
        return {
          id,
          name: (object.get("name") as string | undefined) ?? `${object.type ?? "Layer"} ${index + 1}`,
          type: object.type ?? "object",
          visible: object.visible ?? true,
          locked: object.selectable === false
        };
      })
      .reverse();

    const active = this.canvas.getActiveObjects().map((object) => ensureObjectId(object));
    this.selectedIds = active;
  }

  private handleObjectMoving = (event: { target?: import("fabric").Object; e?: MouseEvent | TouchEvent | KeyboardEvent }) => {
    if (!this.snapToGrid) return;
    const target = event.target;
    if (!target) return;
    const shouldSkip = Boolean((event.e as MouseEvent | undefined)?.shiftKey);
    if (shouldSkip) return;
    const snap = this.gridSize;
    const left = target.left ?? 0;
    const top = target.top ?? 0;
    const snappedLeft = Math.round(left / snap) * snap;
    const snappedTop = Math.round(top / snap) * snap;
    target.set({ left: snappedLeft, top: snappedTop });
    target.setCoords();
    target.canvas?.requestRenderAll?.();
  };

  get activeObject() {
    if (!this.canvas) return null;
    const [object] = this.canvas.getActiveObjects();
    return object ?? null;
  }

  get canUndo() {
    return this.history.length > 1;
  }

  get canRedo() {
    return this.future.length > 0;
  }

  get hasSelection() {
    return this.selectedIds.length > 0;
  }

  private snapshot(): CanvasSnapshot | null {
    if (!this.canvas) return null;
    return this.canvas.toJSON();
  }

  exportSnapshot() {
    return this.snapshot();
  }

  private pushHistory() {
    const snap = this.snapshot();
    if (!snap) return;
    this.history.push(snap);
    if (this.history.length > 50) {
      this.history.shift();
    }
    this.future = [];
  }

  private registerCanvasEvents() {
    if (!this.canvas) return;
    const canvas = this.canvas;

    const recordMutation = () => {
      if (this.isHydrating) return;
      this.refreshLayers();
      this.pushHistory();
    };

    canvas.on("object:added", recordMutation);
    canvas.on("object:modified", recordMutation);
    canvas.on("object:removed", recordMutation);

    const updateSelection = () => {
      if (!this.canvas) return;
      const ids = this.canvas.getActiveObjects().map((object) => ensureObjectId(object));
      runInAction(() => {
        this.selectedIds = ids;
      });
    };

    canvas.on("selection:created", updateSelection);
    canvas.on("selection:updated", updateSelection);
    canvas.on("selection:cleared", () => {
      runInAction(() => {
        this.selectedIds = [];
      });
    });
  }

  async undo() {
    if (!this.canvas || this.history.length <= 1) return;
    const current = this.history.pop();
    if (!current) return;
    this.future.push(current);
    const previous = this.history[this.history.length - 1];
    await this.loadSnapshot(previous);
  }

  async redo() {
    if (!this.canvas || this.future.length === 0) return;
    const next = this.future.pop();
    if (!next) return;
    this.history.push(next);
    await this.loadSnapshot(next);
  }

  private async loadSnapshot(snapshot: CanvasSnapshot) {
    if (!this.canvas) return;
    this.isHydrating = true;
    await new Promise<void>((resolve) => {
      this.canvas!.loadFromJSON(snapshot, () => {
        if (!this.canvas) return;
        if (!this.canvas.backgroundColor) {
          this.canvas.backgroundColor = "#0f172a";
        }
        this.canvas!.renderAll();
        this.refreshLayers();
        const width = this.canvas?.getWidth();
        const height = this.canvas?.getHeight();
        if (typeof width === "number" && typeof height === "number") {
          this.canvasWidth = width;
          this.canvasHeight = height;
          this.applyViewportTransform();
        }
        this.isHydrating = false;
        resolve();
      });
    });
  }

  clearCanvas() {
    if (!this.canvas) return;
    const background = this.canvas.backgroundColor;
    this.canvas.clear();
    this.canvas.backgroundColor = background ?? "#0f172a";
    this.canvas.renderAll();
    this.refreshLayers();
    this.pushHistory();
  }

  async addText(label = "Headline", options?: Partial<import("fabric").TextboxProps>) {
    if (!this.canvas) return;
    const fabric = await getFabric();
    const textbox = new fabric.Textbox(label, {
      left: 80,
      top: 120,
      fontSize: 64,
      fill: "#f8fafc",
      fontWeight: 700,
      shadow: "0px 10px 30px rgba(15, 23, 42, 0.35)",
      editable: true,
      width: 520,
      ...options
    });
    textbox.set("name", label);
    ensureObjectId(textbox);
    this.canvas.add(textbox);
    this.canvas.setActiveObject(textbox);
    this.canvas.renderAll();
  }

  async addRectangle() {
    if (!this.canvas) return;
    const fabric = await getFabric();
    const rect = new fabric.Rect({
      left: 220,
      top: 220,
      width: 360,
      height: 200,
      rx: 24,
      fill: "#1f8d51",
      opacity: 0.85
    });
    rect.set("name", "Highlight Block");
    ensureObjectId(rect);
    this.canvas.add(rect);
    this.canvas.setActiveObject(rect);
    this.canvas.renderAll();
  }

  async addCircle() {
    if (!this.canvas) return;
    const fabric = await getFabric();
    const circle = new fabric.Circle({
      left: 420,
      top: 340,
      radius: 120,
      fill: "#0ea5e9",
      opacity: 0.7
    });
    circle.set("name", "Spotlight");
    ensureObjectId(circle);
    this.canvas.add(circle);
    this.canvas.setActiveObject(circle);
    this.canvas.renderAll();
  }

  async addImageFromUrl(url: string, name = "Asset") {
    if (!this.canvas) return;
    const fabricModule = await getFabric();
    await new Promise<void>((resolve, reject) => {
      fabricModule.Image.fromURL(
        url,
        (img: any) => {
          if (!img) {
            reject(new Error("Failed to create image"));
            return;
          }
          ensureObjectId(img);
          img.set({
            left: 160,
            top: 160,
            selectable: true,
            name
          });
          img.scaleToWidth(420, false);
          img.set({ crossOrigin: "anonymous" });
          this.canvas!.add(img);
          this.canvas!.setActiveObject(img);
          this.canvas!.renderAll();
          resolve();
        },
        { crossOrigin: "Anonymous" }
      );
    });
  }

  async addImageFromFile(file: File) {
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });
    const url = URL.createObjectURL(blob);
    await this.addImageFromUrl(url, file.name);
    URL.revokeObjectURL(url);
  }

  async applyTemplate(template: TemplatePayload & { fields?: TemplateField[] | null }) {
    if (!this.canvas) return;
    if (template.width && template.height) {
      this.canvas.setDimensions({ width: template.width, height: template.height });
      this.canvas.calcOffset();
      this.canvasWidth = template.width;
      this.canvasHeight = template.height;
    }
    await this.loadSnapshot(template.layers);
    this.currentTemplateFields = template.fields ?? [];
    this.templateValues = Object.create(null);
    // lock layout to preserve template integrity
    if (this.canvas) {
      this.canvas.selection = false;
      this.canvas.getObjects().forEach((object) => {
        object.set({ selectable: false, evented: false });
      });
      this.refreshLayers();
    }
    this.pushHistory();
    this.applyViewportTransform();
  }

  private getObjectByFootyId(id: string) {
    if (!this.canvas) return null;
    return this.canvas
      .getObjects()
      .find((object) => ensureObjectId(object) === id) ?? null;
  }

  getTemplateFieldValue(field: TemplateField): unknown {
    if (!this.canvas) return null;
    if (field.type === "list") {
      return field.targetIds.map((targetId) => {
        const object = this.getObjectByFootyId(targetId);
        return (object && "text" in object ? (object as any).text : "") ?? "";
      });
    }

    const object = this.getObjectByFootyId(field.targetId);
    if (!object) return this.templateValues[field.id] ?? null;

    if (field.type === "image") {
      return (object as any).src ?? null;
    }

    if ("text" in object) {
      return (object as any).text ?? "";
    }
    return this.templateValues[field.id] ?? null;
  }

  updateTemplateField(fieldId: string, value: unknown) {
    if (!this.canvas) return;
    const field = this.currentTemplateFields.find((item) => item.id === fieldId);
    if (!field) return;

    this.templateValues[fieldId] = value;

    if (field.type === "text" || field.type === "textarea" || field.type === "number" || field.type === "datetime") {
      const object = this.getObjectByFootyId(field.targetId);
      if (object && "set" in object) {
        object.set("text", String(value ?? ""));
        object.canvas?.renderAll();
        this.refreshLayers();
        this.pushHistory();
      }
      return;
    }

    if (field.type === "image") {
      // handled via updateImageField helper
      return;
    }

    if (field.type === "list") {
      if (!Array.isArray(value)) return;
      field.targetIds.forEach((targetId, index) => {
        const object = this.getObjectByFootyId(targetId);
        if (!object) return;
        const textValue = value[index] ?? "";
        object.set("text", textValue);
      });
      this.canvas.renderAll();
      this.refreshLayers();
      this.pushHistory();
    }
  }

  async updateTemplateImageField(fieldId: string, file: File) {
    if (!this.canvas) return;
    const field = this.currentTemplateFields.find((item) => item.id === fieldId && item.type === "image");
    if (!field) return;
    const target = this.getObjectByFootyId(field.targetId);
    if (!target) return;
    const footyId = ensureObjectId(target);

    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });
    const url = URL.createObjectURL(blob);
    const fabric = await getFabric();

    await new Promise<void>((resolve) => {
      fabric.Image.fromURL(
        url,
        (img) => {
          if (!img) {
            resolve();
            return;
          }
          const canvas = this.canvas!;
          const index = canvas.getObjects().indexOf(target);
          const width = (target.width ?? 0) * (target.scaleX ?? 1);
          const height = (target.height ?? 0) * (target.scaleY ?? 1);
          if (width && height) {
            img.scaleToWidth(width, false);
            img.scaleToHeight(height, false);
          }
          img.setCoords();
          img.set({
            left: target.left,
            top: target.top,
            scaleX: target.scaleX,
            scaleY: target.scaleY,
            angle: target.angle,
            originX: target.originX ?? "left",
            originY: target.originY ?? "top",
            footyId,
            name: target.get("name") ?? field.label,
            selectable: false,
            evented: false
          });

          if (field.mask === "circle") {
            const radius = Math.max(Math.min(width, height) / 2, 1);
            const clip = new fabric.Circle({ radius, left: -radius, top: -radius });
            clip.set({ absolutePositioned: false });
            img.set({ clipPath: clip });
          } else if (field.mask === "diagonal") {
            const clip = new fabric.Polygon(
              [
                { x: -width / 2, y: -height / 2 },
                { x: width / 2, y: -height / 2 },
                { x: width / 2, y: height / 2 },
                { x: -width / 2, y: height / 2 - height * 0.25 }
              ],
              { objectCaching: false }
            );
            img.set({ clipPath: clip });
          }

          canvas.remove(target);
          canvas.insertAt(img, Math.max(index, 0));
          canvas.renderAll();
          this.refreshLayers();
          this.pushHistory();
          resolve();
        },
        { crossOrigin: "Anonymous" }
      );
    });

    URL.revokeObjectURL(url);
  }

  async addStandingsTable(rows: Array<{ team_name: string; points: number; goal_diff?: number }>) {
    if (!this.canvas) return;
    const topRows = rows.slice(0, 6);
    const lines = topRows
      .map((row, index) => `${String(index + 1).padStart(2, " ")}  ${row.team_name.padEnd(18, " ")}  ${String(row.points).padStart(2, " ")} pts`)
      .join("\n");
    await this.addText(lines, {
      fontFamily: "Courier New, monospace",
      fontSize: 32,
      fill: "#e2e8f0",
      textAlign: "left",
      width: 520
    });
  }

  async addMatchSummary(match: { competition: string; fixture: string; kickoff: string }) {
    if (!this.canvas) return;
    const date = match.kickoff ? new Date(match.kickoff) : new Date();
    const text = `${match.competition}\n${match.fixture}\n${date.toLocaleString()}`;
    await this.addText(text, {
      fontSize: 40,
      lineHeight: 1.4,
      fill: "#f1f5f9",
      textAlign: "center",
      width: 480,
      left: 300,
      top: 640
    });
  }

  async animateSelection(options: AnimationOptions = {}) {
    const object = this.activeObject;
    if (!object) return;
    const { direction = "up", distance = 80, duration = 0.8 } = options;
    const { gsap } = await import("gsap");

    const targetProps: Record<string, number> = {};
    if (direction === "up" || direction === "down") {
      const currentTop = object.top ?? 0;
      targetProps.top = currentTop + (direction === "up" ? -distance : distance);
    } else {
      const currentLeft = object.left ?? 0;
      targetProps.left = currentLeft + (direction === "left" ? -distance : distance);
    }

    gsap.to(object, {
      ...targetProps,
      duration,
      ease: "power2.inOut",
      yoyo: true,
      repeat: 1,
      onUpdate: () => {
        object.setCoords();
        object.canvas?.renderAll();
      }
    });
  }

  async removeBackgroundFromSelection() {
    const object = this.activeObject as import("fabric").Image | null;
    if (!object || object.type !== "image" || !this.canvas) return;

    const dataUrl = object.toDataURL({ format: "png" });
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const formData = new FormData();
    formData.append("file", new File([blob], "cutout.png", { type: "image/png" }));

    const result = await fetch("/api/background", {
      method: "POST",
      body: formData
    });

    if (!result.ok) {
      console.warn("Background removal failed", await result.text());
      return;
    }

    const buffer = await result.arrayBuffer();
    const newBlob = new Blob([buffer], { type: "image/png" });
    const url = URL.createObjectURL(newBlob);
    const fabricModule = await getFabric();

    await new Promise<void>((resolve) => {
      fabricModule.Image.fromURL(
        url,
        (img: any) => {
          if (!img) {
            resolve();
            return;
          }
          ensureObjectId(img);
          img.set({
            left: object.left,
            top: object.top,
            scaleX: object.scaleX,
            scaleY: object.scaleY,
            angle: object.angle,
            name: object.get("name") ?? "Cutout"
          });
          this.canvas?.remove(object);
          this.canvas?.add(img);
          this.canvas?.setActiveObject(img);
          this.canvas?.renderAll();
          resolve();
        },
        { crossOrigin: "Anonymous" }
      );
    });

    URL.revokeObjectURL(url);
  }

  selectLayer(id: string) {
    if (!this.canvas) return;
    const object = this.canvas
      .getObjects()
      .find((item) => ensureObjectId(item) === id);
    if (!object) return;
    this.canvas.discardActiveObject();
    this.canvas.setActiveObject(object);
    this.canvas.renderAll();
    this.refreshLayers();
  }

  toggleLock(id: string) {
    if (!this.canvas) return;
    const object = this.canvas
      .getObjects()
      .find((item) => ensureObjectId(item) === id);
    if (!object) return;
    const currentSelectable = object.selectable ?? true;
    const nextSelectable = !currentSelectable;
    object.set({ selectable: nextSelectable, evented: nextSelectable });
    object.canvas?.renderAll();
    this.refreshLayers();
  }

  toggleVisibility(id: string) {
    if (!this.canvas) return;
    const object = this.canvas
      .getObjects()
      .find((item) => ensureObjectId(item) === id);
    if (!object) return;
    object.set({ visible: !(object.visible ?? true) });
    object.canvas?.renderAll();
    this.refreshLayers();
  }

  toggleSnapToGrid() {
    this.snapToGrid = !this.snapToGrid;
  }

  setCanvasDimensions(width: number, height: number) {
    if (!this.canvas) return;
    this.canvas.setDimensions({ width, height });
    this.canvas.calcOffset();
    this.canvas.renderAll();
    this.pushHistory();
    this.canvasWidth = width;
    this.canvasHeight = height;
    this.applyViewportTransform();
  }

  deleteSelection() {
    if (!this.canvas) return;
    this.canvas.getActiveObjects().forEach((object) => this.canvas?.remove(object));
    this.canvas.discardActiveObject();
    this.canvas.renderAll();
    this.refreshLayers();
    this.pushHistory();
  }

  updateActiveObject(properties: Record<string, unknown>) {
    const object = this.activeObject;
    if (!object) return;
    object.set(properties);
    object.setCoords();
    object.canvas?.renderAll();
    this.refreshLayers();
    this.pushHistory();
  }

  exportToDataURL(format: "png" | "jpeg" = "png") {
    if (!this.canvas) return null;
    return this.canvas.toDataURL({ format, multiplier: 1 });
  }

  downloadProject() {
    const snapshot = this.snapshot();
    if (!snapshot) return;
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `footy-project-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  downloadImage(format: "png" | "jpeg" = "png") {
    const dataUrl = this.exportToDataURL(format);
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `footy-export-${Date.now()}.${format}`;
    link.click();
  }

  updateViewport(width: number, height: number) {
    if (width === this.viewportWidth && height === this.viewportHeight) return;
    this.viewportWidth = width;
    this.viewportHeight = height;
    this.applyViewportTransform();
  }

  private applyViewportTransform() {
    if (!this.canvas) return;
    const baseWidth = Math.max(this.canvasWidth || this.canvas?.getWidth() || 1080, 1);
    const baseHeight = Math.max(this.canvasHeight || this.canvas?.getHeight() || 1080, 1);

    const viewportWidth = Math.max(this.viewportWidth, 320);
    const viewportHeight = Math.max(this.viewportHeight, 320);

    const scale = Math.min(viewportWidth / baseWidth, viewportHeight / baseHeight);
    const element = this.canvas.getElement();
    if (element) {
      element.style.width = `${baseWidth * scale}px`;
      element.style.height = `${baseHeight * scale}px`;
    }

    this.canvas.setDimensions({ width: baseWidth, height: baseHeight });
    this.canvas.setViewportTransform([scale, 0, 0, scale, 0, 0]);
    this.canvas.calcOffset();
    this.canvas.renderAll();
    this.currentZoom = scale;
  }
}

export const canvasStore = new CanvasStore();
