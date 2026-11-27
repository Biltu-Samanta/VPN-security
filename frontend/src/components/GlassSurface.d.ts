import type { CSSProperties, ReactNode, RefObject } from "react";

export interface GlassSurfaceProps {
  children?: ReactNode;
  as?: "div" | "main" | "section";
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  shape?: string;
  refraction?: boolean;
  renderer?: "auto" | "svg" | "webgl";
  backdrop?: RefObject<HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null>;
  distortionScale?: number;
  borderWidth?: number;
  blur?: number;
  brightness?: number;
  opacity?: number;
  displace?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  backgroundOpacity?: number;
  saturation?: number;
  xChannel?: "R" | "G" | "B";
  yChannel?: "R" | "G" | "B";
  mixBlendMode?: CSSProperties["mixBlendMode"];
  className?: string;
  style?: CSSProperties;
}

export default function GlassSurface(props: GlassSurfaceProps): ReactNode;