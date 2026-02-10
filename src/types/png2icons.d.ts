declare module "png2icons" {
  /** Bilinear interpolation */
  export const BILINEAR: number;
  /** Bicubic interpolation */
  export const BICUBIC: number;
  /** Nearest-neighbor interpolation */
  export const NEAREST_NEIGHBOR: number;
  /** Hermite interpolation */
  export const HERMITE: number;
  /** Bezier interpolation */
  export const BEZIER: number;

  /**
   * Create an ICO file from a PNG buffer.
   * @param input PNG buffer
   * @param scalingAlgorithm Interpolation algorithm
   * @param numOfColors Number of colors (0 = true color)
   * @param usePNG Use PNG compression in ICO
   * @returns ICO buffer or null
   */
  export function createICO(
    input: Buffer,
    scalingAlgorithm: number,
    numOfColors: number,
    usePNG?: boolean
  ): Buffer | null;

  /**
   * Create an ICNS file from a PNG buffer.
   * @param input PNG buffer
   * @param scalingAlgorithm Interpolation algorithm
   * @param numOfColors Number of colors (0 = true color)
   * @returns ICNS buffer or null
   */
  export function createICNS(
    input: Buffer,
    scalingAlgorithm: number,
    numOfColors: number
  ): Buffer | null;
}
