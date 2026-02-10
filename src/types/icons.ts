export interface IconSpec {
  size: number;
  width?: number; // for non-square (e.g., wide tile)
  height?: number;
  name: string;
}

export interface PlatformConfig {
  id: string;
  label: string;
  folder: string;
  icons: IconSpec[];
  extras?: ("ico" | "icns")[];
}
