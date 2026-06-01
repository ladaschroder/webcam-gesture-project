import { ControlPanel } from './components/ControlPanel'
import { StatusPill } from './components/StatusPill'
import { TrackingStage } from './components/TrackingStage'
import { useHandTracking } from './hooks/useHandTracking'
import './App.css'

function App() {
  const {
    canvasRef,
    clearDrawing,
    colorLabel,
    colorValue,
    cycleColor,
    drawingCanvasRef,
    handleCameraError,
    handleCameraReady,
    isLoading,
    isRunning,
    savePhoto,
    startCamera,
    stopCamera,
    strokeCount,
    tracking,
    webcamRef,
  } = useHandTracking()

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Webcam control</p>
          <h1>Hand Draw</h1>
        </div>
        <StatusPill mode={tracking.mode} label={tracking.label} />
      </header>

      <section className="workspace" aria-label="Hand controlled drawing">
        <TrackingStage
          canvasRef={canvasRef}
          drawingCanvasRef={drawingCanvasRef}
          onCameraError={handleCameraError}
          onCameraReady={handleCameraReady}
          isLoading={isLoading}
          isRunning={isRunning}
          onStartCamera={startCamera}
          webcamRef={webcamRef}
        />

        <ControlPanel
          clearDrawing={clearDrawing}
          colorLabel={colorLabel}
          colorValue={colorValue}
          cycleColor={cycleColor}
          isLoading={isLoading}
          isRunning={isRunning}
          onSavePhoto={savePhoto}
          onStartCamera={startCamera}
          onStopCamera={stopCamera}
          strokeCount={strokeCount}
          tracking={tracking}
        />
      </section>
    </main>
  )
}

export default App
