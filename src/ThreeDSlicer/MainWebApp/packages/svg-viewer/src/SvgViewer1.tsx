// @ts-nocheck

import { identity, Matrix, scale, toSVG, transform, translate } from 'transformation-matrix';
import { parseViewBox } from './helpers/parseViewBox';
import { forwardRef, ReactElement, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { isTouchDevice } from './helpers/detect-touch';
import {
  onMouseDown,
  onMouseMove,
  onMouseUp,
  // onDoubleClick,
  onMouseEnterOrLeave,
  onWheel,
} from './helpers/interactions';
import { Point, SvgElementProps, SvgViewBox, ViewerMouseAction, SvgElementClickInfo, SvgViewerHandle } from './types';
import React from 'react';
import { fitToViewer } from './helpers/zoom';

export type SvgViewerState = { mousePos?: Point; action: ViewerMouseAction; transformMatrix?: Matrix };

export type SvgViewerProps = {
  viewerWidth: number;
  viewerHeight: number;
  className: string;
  svgElement: ReactElement<SvgElementProps>;
  tool: string;
  onElementClick?: (info: SvgElementClickInfo | null) => void;
  enableSelection?: boolean;
  styles?: {
    backgroundColor: string;
    svgElement: { backgroundColor: string };
  };
};

export type SvgViewerDimensions = {
  width: number;
  height: number;
  viewbox: SvgViewBox;
};

export const SvgViewer1 = forwardRef<SvgViewerHandle, SvgViewerProps>(
  (
    {
      viewerWidth,
      viewerHeight,
      className,
      svgElement,
      tool,
      styles,
      onElementClick,
      enableSelection = false,
    },
    ref,
  ) => {
    const [svgState, setSvgState] = useState<SvgViewerState>({
      mousePos: { x: 0, y: 0 },
      action: ViewerMouseAction.IDLE,
      transformMatrix: identity(),
    });

    const viewerRef = React.useRef<SVGSVGElement>(null);
    const mouseDownPosRef = useRef<{ x: number; y: number } | null>(null);
    const svgViewbox = parseViewBox(svgElement.props.viewBox ?? '');

  useEffect(() => {
    console.log('size', viewerWidth, viewerHeight);
    const newTransformMatrix = fitToViewer({
      width: viewerWidth,
      height: viewerHeight,
      viewbox: svgViewbox,
    });

    setSvgState({
      ...svgState,
      transformMatrix: newTransformMatrix,
    });
  }, [viewerWidth, viewerHeight]);

  const centerOn = (svgPoint: { x: number; y: number }, zoomLevel?: number) => {
    const currentZoom = svgState.transformMatrix?.a ?? 1;
    const zoom = zoomLevel ?? currentZoom;
    const cx = viewerWidth / 2;
    const cy = viewerHeight / 2;

    const matrix = transform(
      translate(cx - zoom * svgPoint.x, cy - zoom * svgPoint.y),
      scale(zoom, zoom),
    );

    setSvgState((prev) => ({ ...prev, transformMatrix: matrix }));
  };

  const reset = () => {
    const newTransformMatrix = fitToViewer({
      width: viewerWidth,
      height: viewerHeight,
      viewbox: svgViewbox,
    });

    setSvgState((prev) => ({ ...prev, transformMatrix: newTransformMatrix }));
  };

  useImperativeHandle(ref, () => ({ centerOn, reset }));

  const handleMouseDown = (event: React.MouseEvent<SVGSVGElement>) => {
    mouseDownPosRef.current = { x: event.clientX, y: event.clientY };
    const newState = onMouseDown(event, viewerRef.current, tool, svgState);
    setSvgState(newState);
  };

  const handleMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
    // let { left, top } = viewerRef.current.getBoundingClientRect();
    // let x = event.clientX - Math.round(left);
    // let y = event.clientY - Math.round(top);

    let newState = onMouseMove(event, viewerRef.current, tool, svgState, {
      width: viewerWidth,
      height: viewerHeight,
      viewbox: svgViewbox,
    });

    setSvgState(newState);

    // if (getValue !== nextValue) setValue(nextValue);
    // setPointerX(x);
    // setPointerY(y);
  };

  const handleMouseUp = (event: React.MouseEvent<SVGSVGElement>) => {
    let newState = onMouseMove(event, viewerRef.current, tool, svgState, {
      width: viewerWidth,
      height: viewerHeight,
      viewbox: svgViewbox,
    });

    setSvgState(newState);
  };

  // const handleMouseEnter = (event: React.MouseEvent<SVGSVGElement>) => {
  //   if (isTouchDevice()) return;
  //   let nextValue = onMouseEnterOrLeave(event, viewerRef.current, tool, getValue, viewerProps);
  //   if (getValue !== nextValue) setValue(nextValue);
  // };

  // const handleMouseLeave = (event: React.MouseEvent<SVGSVGElement>) => {
  //   let nextValue = onMouseEnterOrLeave(event, viewerRef.current, tool, getValue, viewerProps);
  //   if (getValue !== nextValue) setValue(nextValue);
  // };

  const handleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!enableSelection) {
      return;
    }

    const down = mouseDownPosRef.current;
    if (down) {
      const dx = event.clientX - down.x;
      const dy = event.clientY - down.y;
      if (Math.hypot(dx, dy) > 5) {
        return; // it was a pan/drag, not a click
      }
    }

    const target = event.target as Element | null;
    const el =
      target?.closest?.('[data-component-id], [data-connection-from]') ?? null;

    if (!el) {
      onElementClick?.(null);
      return;
    }

    onElementClick?.({
      componentId: el.getAttribute('data-component-id') ?? undefined,
      connectionFrom: el.getAttribute('data-connection-from') ?? undefined,
      connectionTo: el.getAttribute('data-connection-to') ?? undefined,
      connectionFromPoint:
        el.getAttribute('data-connection-from-point') ?? undefined,
      connectionToPoint: el.getAttribute('data-connection-to-point') ?? undefined,
      connectionKey: el.getAttribute('data-connection-key') ?? undefined,
    });
  };

  // const handleDoubleClick = (event: React.MouseEvent<SVGSVGElement>) => {
  //   let nextValue = onDoubleClick(event, viewerRef.current, tool, getValue, viewerProps);
  //   if (getValue !== nextValue) setValue(nextValue);
  // };

  const handleTouchStart = (event: React.TouchEvent<SVGSVGElement>) => {
    // let nextValue = onTouchStart(event, viewerRef.current, tool, getValue, viewerProps);
    // if (getValue !== nextValue) setValue(nextValue);
  };

  const handleTouchMove = (event: React.TouchEvent<SVGSVGElement>) => {
    // let nextValue = onTouchMove(event, viewerRef.current, tool, getValue, viewerProps);
    // if (getValue !== nextValue) setValue(nextValue);
  };

  const handleTouchEnd = (event: React.TouchEvent<SVGSVGElement>) => {
    // let nextValue = onTouchEnd(event, viewerRef.current, tool, getValue, viewerProps);
    // if (getValue !== nextValue) setValue(nextValue);
  };

  const handleTouchCancel = (event: React.TouchEvent<SVGSVGElement>) => {
    // let nextValue = onTouchCancel(event, viewerRef.current, tool, getValue, viewerProps);
    // if (getValue !== nextValue) setValue(nextValue);
  };

  const handleOnWheel = (event: React.WheelEvent<SVGSVGElement>) => {
    const scaleFactorOnWheel = 1.06;
    let newState = onWheel(event, viewerRef.current, svgState, scaleFactorOnWheel);
    setSvgState(newState);
  };

  return (
    <div style={{ position: 'relative', width: viewerWidth, height: viewerHeight }} className={className}>
      <svg
        ref={viewerRef}
        width={viewerWidth}
        height={viewerHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        // onDoubleClick={handleDoubleClick}
        // onMouseEnter={handleMouseEnter}
        // onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        onWheel={handleOnWheel}
      >
        <rect
          fill={styles?.backgroundColor ?? '#FFF'}
          x={0}
          y={0}
          width={viewerWidth}
          height={viewerHeight}
          style={{ pointerEvents: 'none' }}
        />

        <g
          transform={svgState?.transformMatrix ? toSVG(svgState.transformMatrix) : undefined}
          style={enableSelection ? undefined : { pointerEvents: 'none' }}
        >
          <rect
            fill={styles?.svgElement?.backgroundColor ?? '#fff'}
            x={svgViewbox.minX || 0}
            y={svgViewbox.minY || 0}
            width={svgViewbox.width}
            height={svgViewbox.height}
          />
          <g>{svgElement.props.children}</g>
        </g>
      </svg>
    </div>
    );
  },
);

SvgViewer1.displayName = 'SvgViewer1';
