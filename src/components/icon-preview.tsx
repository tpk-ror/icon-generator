"use client";

import { platforms } from "@/lib/icon-sizes";
import { PlatformSection } from "./platform-section";

export function IconPreview() {
  return (
    <div className="grid gap-3">
      <h2 className="text-lg font-semibold">Generated Icons</h2>
      {platforms.map((platform) => (
        <PlatformSection key={platform.id} platform={platform} />
      ))}
    </div>
  );
}
