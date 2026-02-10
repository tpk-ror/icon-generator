import sharp from "sharp";
import png2icons from "png2icons";
import archiver from "archiver";
import { Readable } from "stream";
import { platforms } from "./icon-sizes";
import { IconSpec } from "@/types/icons";

export async function validateInput(
  buffer: Buffer
): Promise<{ width: number; height: number }> {
  const metadata = await sharp(buffer).metadata();

  if (metadata.format !== "png") {
    throw new Error("File must be a PNG image.");
  }

  const { width, height } = metadata;
  if (!width || !height) {
    throw new Error("Could not read image dimensions.");
  }

  if (width !== height) {
    throw new Error(
      `Image must be square. Got ${width}x${height}.`
    );
  }

  if (width < 1024) {
    throw new Error(
      `Image must be at least 1024x1024. Got ${width}x${height}.`
    );
  }

  return { width, height };
}

async function resizeIcon(
  buffer: Buffer,
  size: number
): Promise<Buffer> {
  return sharp(buffer)
    .resize(size, size, {
      kernel: sharp.kernel.lanczos3,
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function resizeWithPadding(
  buffer: Buffer,
  iconWidth: number,
  iconHeight: number,
  iconSize: number
): Promise<Buffer> {
  // First resize the icon to fit within the target height
  const resized = await sharp(buffer)
    .resize(iconSize, iconSize, {
      kernel: sharp.kernel.lanczos3,
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  // Then place it centered on a transparent canvas of the target dimensions
  return sharp({
    create: {
      width: iconWidth,
      height: iconHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: resized,
        gravity: "centre",
      },
    ])
    .png()
    .toBuffer();
}

function generateICO(buffer: Buffer): Buffer | null {
  return png2icons.createICO(buffer, png2icons.BILINEAR, 0, true);
}

function generateICNS(buffer: Buffer): Buffer | null {
  return png2icons.createICNS(buffer, png2icons.BILINEAR, 0);
}

export async function generateAllIcons(
  inputBuffer: Buffer
): Promise<Buffer> {
  await validateInput(inputBuffer);

  // Collect all unique square sizes needed across all platforms
  const uniqueSizes = new Set<number>();
  for (const platform of platforms) {
    for (const icon of platform.icons) {
      if (!icon.width) {
        uniqueSizes.add(icon.size);
      }
    }
  }

  // Batch resize: process 10 at a time
  const sizeArray = Array.from(uniqueSizes);
  const resizedMap = new Map<number, Buffer>();

  for (let i = 0; i < sizeArray.length; i += 10) {
    const batch = sizeArray.slice(i, i + 10);
    const results = await Promise.all(
      batch.map(async (size) => ({
        size,
        buffer: await resizeIcon(inputBuffer, size),
      }))
    );
    for (const { size, buffer } of results) {
      resizedMap.set(size, buffer);
    }
  }

  // Generate ICO and ICNS from original full-size buffer
  const icoBuffer = generateICO(inputBuffer);
  const icnsBuffer = generateICNS(inputBuffer);

  // Build ZIP
  return new Promise<Buffer>((resolve, reject) => {
    const archive = archiver("zip", { zlib: { level: 6 } });
    const chunks: Buffer[] = [];

    const passthrough = new Readable({
      read() {},
    });

    archive.on("data", (chunk: Buffer) => chunks.push(chunk));
    archive.on("end", () => resolve(Buffer.concat(chunks)));
    archive.on("error", reject);

    // Add files per platform
    for (const platform of platforms) {
      for (const icon of platform.icons) {
        if (icon.width && icon.height) {
          // Non-square icon (wide tile) — handled separately below
          continue;
        }
        const buf = resizedMap.get(icon.size);
        if (buf) {
          archive.append(buf, {
            name: `icons/${platform.folder}/${icon.name}`,
          });
        }
      }

      // ICO extras
      if (platform.extras?.includes("ico") && icoBuffer) {
        const icoName =
          platform.id === "web" ? "favicon.ico" : platform.id === "electron" ? "icon.ico" : "app.ico";
        archive.append(icoBuffer, {
          name: `icons/${platform.folder}/${icoName}`,
        });
      }

      // ICNS extras
      if (platform.extras?.includes("icns") && icnsBuffer) {
        const icnsName =
          platform.id === "electron" ? "icon.icns" : "app.icns";
        archive.append(icnsBuffer, {
          name: `icons/${platform.folder}/${icnsName}`,
        });
      }
    }

    // Handle wide tile (310x150) for Windows Store
    const wideTileSpec = platforms
      .find((p) => p.id === "windows-store")
      ?.icons.find((i): i is IconSpec & { width: number; height: number } =>
        !!(i.width && i.height)
      );

    if (wideTileSpec) {
      resizeWithPadding(
        inputBuffer,
        wideTileSpec.width,
        wideTileSpec.height,
        wideTileSpec.size
      ).then((wideBuf) => {
        archive.append(wideBuf, {
          name: `icons/windows-store/${wideTileSpec.name}`,
        });
        archive.finalize();
      }).catch(reject);
    } else {
      archive.finalize();
    }
  });
}
