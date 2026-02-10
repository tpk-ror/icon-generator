"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformConfig } from "@/types/icons";

interface PlatformSectionProps {
  platform: PlatformConfig;
}

export function PlatformSection({ platform }: PlatformSectionProps) {
  const [open, setOpen] = useState(false);

  const fileCount =
    platform.icons.length +
    (platform.extras?.includes("ico") ? 1 : 0) +
    (platform.extras?.includes("icns") ? 1 : 0);

  return (
    <Card>
      <CardHeader
        className="cursor-pointer select-none"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-base">{platform.label}</CardTitle>
            <Badge variant="secondary">{fileCount} files</Badge>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </CardHeader>
      {open && (
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {platform.icons.map((icon) => (
              <Badge key={icon.name} variant="outline" className="font-mono text-xs">
                {icon.width && icon.height
                  ? `${icon.width}x${icon.height}`
                  : `${icon.size}x${icon.size}`}
              </Badge>
            ))}
            {platform.extras?.map((ext) => (
              <Badge key={ext} variant="outline" className="font-mono text-xs">
                .{ext}
              </Badge>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
