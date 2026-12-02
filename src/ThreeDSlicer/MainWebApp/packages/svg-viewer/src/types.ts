// @ts-nocheck

export type SvgViewBox = {
  minX: number;
  minY: number;
  width: number;
  height: number;
};

export type SvgElementProps = {
  viewBox?: string;
  width?: number;
  height?: number;
  children?: React.ReactNode;
};

export type Point = {
  x: number;
  y: number;
};

export enum ViewerMouseAction {
  IDLE = 'idle',
  PANNING = 'panning',
  ZOOMING = 'zooming',
}

export enum ViewerSvgAlign {
  CENTER = 'center',
  LEFT = 'left',
  RIGHT = 'right',
  TOP = 'top',
  BOTTOM = 'bottom',
  COVER = 'cover',
}

export type SvgElementClickInfo = {
  componentId?: string;
  connectionFrom?: string;
  connectionTo?: string;
  connectionFromPoint?: string;
  connectionToPoint?: string;
  connectionKey?: string;
};

export type SvgViewerHandle = {
  centerOn: (svgPoint: { x: number; y: number }, zoomLevel?: number) => void;
  reset: () => void;
};
