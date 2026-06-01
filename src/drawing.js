export const COLORS = [
  { label: 'Teal', value: '#1fbba6' },
  { label: 'Coral', value: '#f06a57' },
  { label: 'Amber', value: '#f3a72e' },
  { label: 'Purple', value: '#9b8ef2' },
  { label: 'White', value: '#f8f4ea' },
  { label: 'Black', value: '#151514' },
];

export const LINE_WIDTH = 6;

export function renderDot(ctx, x, y, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, LINE_WIDTH / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderSegment(ctx, x1, y1, x2, y2, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = LINE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function redrawAllStrokes(canvas, strokes, currentStroke) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const stroke of strokes) {
    drawStroke(ctx, stroke, canvas.width, canvas.height);
  }
  if (currentStroke) {
    drawStroke(ctx, currentStroke, canvas.width, canvas.height);
  }
}

function drawStroke(ctx, stroke, w, h) {
  const { points, color } = stroke;
  if (points.length === 0) return;

  if (points.length === 1) {
    renderDot(ctx, points[0].x * w, points[0].y * h, color);
    return;
  }

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = LINE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x * w, points[0].y * h);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x * w, points[i].y * h);
  }
  ctx.stroke();
  ctx.restore();
}
