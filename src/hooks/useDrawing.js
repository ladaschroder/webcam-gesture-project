import { useRef, useState } from 'react';
import { COLORS, redrawAllStrokes, renderDot, renderSegment } from '../drawing';

export function useDrawing() {
  const drawingCanvasRef = useRef(null);
  const stateRef = useRef({
    strokes: [],
    currentStroke: null,
    colorIndex: 0,
  });

  const [strokeCount, setStrokeCount] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);

  function updateDrawing(gesture) {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = stateRef.current;
    const color = COLORS[state.colorIndex].value;
    const x = gesture.indexTip.x * canvas.width;
    const y = gesture.indexTip.y * canvas.height;

    if (gesture.isPinching) {
      if (!state.currentStroke) {
        state.currentStroke = {
          color,
          points: [{ x: gesture.indexTip.x, y: gesture.indexTip.y }],
        };
        renderDot(ctx, x, y, color);
      } else {
        const last = state.currentStroke.points.at(-1);
        renderSegment(ctx, last.x * canvas.width, last.y * canvas.height, x, y, color);
        state.currentStroke.points.push({ x: gesture.indexTip.x, y: gesture.indexTip.y });
      }
    } else {
      if (state.currentStroke) {
        state.strokes.push(state.currentStroke);
        state.currentStroke = null;
        setStrokeCount(state.strokes.length);
      }
    }
  }

  function resizeDrawingCanvas(video) {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      const state = stateRef.current;
      redrawAllStrokes(canvas, state.strokes, state.currentStroke);
    }
  }

  function clearDrawing() {
    const canvas = drawingCanvasRef.current;
    const state = stateRef.current;
    state.strokes = [];
    state.currentStroke = null;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStrokeCount(0);
  }

  function cycleColor() {
    const state = stateRef.current;
    const next = (state.colorIndex + 1) % COLORS.length;
    state.colorIndex = next;
    setColorIndex(next);
  }

  return {
    clearDrawing,
    colorIndex,
    colorLabel: COLORS[colorIndex].label,
    colorValue: COLORS[colorIndex].value,
    cycleColor,
    drawingCanvasRef,
    resizeDrawingCanvas,
    strokeCount,
    updateDrawing,
  };
}
