export function ControlPanel({
  clearDrawing,
  colorLabel,
  colorValue,
  cycleColor,
  isLoading,
  isRunning,
  onSavePhoto,
  onStartCamera,
  onStopCamera,
  strokeCount,
  tracking,
}) {
  return (
    <aside className="control-panel">
      <Metric label="Hand" value={tracking.hand} />
      <Metric label="Gesture" value={tracking.gesture} />
      <Metric label="Strokes" value={String(strokeCount)} />

      <div className="metric">
        <span>Color</span>
        <div className="color-row">
          <div className="color-swatch" style={{ background: colorValue }} />
          <button type="button" className="color-cycle-btn" onClick={cycleColor}>
            {colorLabel}
          </button>
        </div>
      </div>

      <div className="panel-actions">
        <button
          type="button"
          className="camera-button clear-button"
          onClick={clearDrawing}
          disabled={!isRunning}
        >
          Clear canvas
        </button>
        <button
          type="button"
          className="camera-button clear-button"
          onClick={onSavePhoto}
          disabled={!isRunning}
        >
          Save photo
        </button>
        <button
          type="button"
          className="camera-button"
          onClick={isRunning ? onStopCamera : onStartCamera}
          disabled={isLoading}
        >
          {getCameraButtonLabel(isRunning, isLoading)}
        </button>
      </div>
    </aside>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function getCameraButtonLabel(isRunning, isLoading) {
  if (isRunning) return "Stop camera";
  if (isLoading) return "Loading...";
  return "Start camera";
}
