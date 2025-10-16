export type ExportFormat = "mp4" | "gif" | "webm";

let ffmpegInstance: any | null = null;

async function getFFmpeg() {
  if (!ffmpegInstance) {
    const ffmpegModule = await import("@ffmpeg/ffmpeg");
    const createFFmpeg =
      (ffmpegModule as any).createFFmpeg ?? (ffmpegModule as any).default?.createFFmpeg;
    if (!createFFmpeg) {
      throw new Error("FFmpeg wasm bundle unavailable");
    }
    ffmpegInstance = createFFmpeg({ log: false });
  }
  if (!ffmpegInstance.isLoaded()) {
    await ffmpegInstance.load();
  }
  return ffmpegInstance;
}

export async function exportFramesToVideo(frames: Uint8Array[], width: number, height: number, format: ExportFormat) {
  const ffmpeg = await getFFmpeg();

  frames.forEach((frame, index) => {
    ffmpeg.FS("writeFile", `frame_${index}.png`, frame);
  });

  const extension = format === "webm" ? "webm" : format;

  await ffmpeg.run(
    "-framerate",
    "30",
    "-i",
    "frame_%d.png",
    "-vf",
    `scale=${width}:${height}:flags=lanczos`,
    `output.${extension}`
  );

  const data = ffmpeg.FS("readFile", `output.${extension}`);

  frames.forEach((_, index) => ffmpeg.FS("unlink", `frame_${index}.png`));
  ffmpeg.FS("unlink", `output.${extension}`);

  return data;
}
