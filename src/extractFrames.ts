import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import fs from 'fs/promises';
import path from 'path';

ffmpeg.setFfmpegPath(ffmpegStatic!);

export async function extractFrames(
  inputPath: string,
  outDir: string,
  everySeconds = 2,
  maxFrames = 60
): Promise<string[]> {
  await fs.mkdir(outDir, { recursive: true });

  // Generate a pattern like frame_%04d.png at ~1/ everySeconds FPS
  const fpsExpr = 1 / everySeconds;
  const pattern = path.join(outDir, 'frame_%04d.png');

  await new Promise<void>((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions([`-vf`, `fps=${fpsExpr}`])
      .output(pattern)
      .on('end', () => resolve())
      .on('error', reject)
      .run();
  });

  // Collect files, enforce maxFrames
  const files = (await fs.readdir(outDir))
    .filter(f => f.toLowerCase().endsWith('.png'))
    .sort()
    .slice(0, maxFrames)
    .map(f => path.join(outDir, f));

  return files;
}
