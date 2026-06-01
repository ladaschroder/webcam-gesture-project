import { useEffect, useRef, useState } from 'react'
import {
  READY_STATUS,
  clearCanvas,
  createHandLandmarker,
  drawHand,
  resizeCanvasToVideo,
} from '../handTracking'
import { getHandGesture } from '../gestures'
import { useDrawing } from './useDrawing'

export function useHandTracking() {
  const webcamRef = useRef(null)
  const canvasRef = useRef(null)
  const handLandmarkerRef = useRef(null)
  const animationRef = useRef(0)
  const lastVideoTimeRef = useRef(-1)

  const [isRunning, setIsRunning] = useState(false)
  const [tracking, setTracking] = useState(READY_STATUS)

  const {
    clearDrawing,
    colorLabel,
    colorValue,
    cycleColor,
    drawingCanvasRef,
    resizeDrawingCanvas,
    strokeCount,
    updateDrawing,
  } = useDrawing()

  function stopCamera() {
    cancelAnimationFrame(animationRef.current)
    animationRef.current = 0
    lastVideoTimeRef.current = -1
    clearCanvas(canvasRef.current)
    setIsRunning(false)
    setTracking(READY_STATUS)
  }

  function runFrameLoop() {
    const video = webcamRef.current?.video
    const canvas = canvasRef.current
    const handLandmarker = handLandmarkerRef.current

    if (!video || !canvas || !handLandmarker) {
      return
    }

    resizeCanvasToVideo(canvas, video)
    resizeDrawingCanvas(video)

    if (hasNewVideoFrame(video, lastVideoTimeRef.current)) {
      lastVideoTimeRef.current = video.currentTime
      const results = handLandmarker.detectForVideo(video, performance.now())
      const landmarks = results.landmarks?.[0]

      if (landmarks) {
        drawHand(canvas, landmarks)
        const gesture = getHandGesture(landmarks)
        updateDrawing(gesture)
        setTracking(createTrackingStatus(results, gesture))
      } else {
        clearCanvas(canvas)
        setTracking(createSearchingStatus())
      }
    }

    animationRef.current = requestAnimationFrame(runFrameLoop)
  }

  async function startCamera() {
    if (isRunning || tracking.mode === 'loading') {
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setTracking(createErrorStatus('Camera unavailable'))
      return
    }

    setTracking({
      ...READY_STATUS,
      mode: 'loading',
      label: 'Loading model',
    })

    try {
      if (!handLandmarkerRef.current) {
        handLandmarkerRef.current = await createHandLandmarker()
      }

      setIsRunning(true)
      setTracking(createSearchingStatus())
    } catch (error) {
      console.error(error)
      stopCamera()
      setTracking(createErrorStatus(getCameraErrorLabel(error)))
    }
  }

  function savePhoto() {
    const drawingCanvas = drawingCanvasRef.current;
    if (!drawingCanvas) return;

    const w = drawingCanvas.width || 1280;
    const h = drawingCanvas.height || 720;

    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#151514';
    ctx.fillRect(0, 0, w, h);

    const video = webcamRef.current?.video;
    if (video && video.readyState >= 2) {
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.globalAlpha = 0.86;
      ctx.drawImage(video, 0, 0, w, h);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(drawingCanvas, 0, 0);
    ctx.restore();

    offscreen.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hand-draw-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  }

  function handleCameraReady() {
    cancelAnimationFrame(animationRef.current)
    runFrameLoop()
  }

  function handleCameraError(error) {
    console.error(error)
    stopCamera()
    setTracking(createErrorStatus(getCameraErrorLabel(error)))
  }

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationRef.current)
      handLandmarkerRef.current?.close()
    }
  }, [])

  return {
    canvasRef,
    clearDrawing,
    colorLabel,
    colorValue,
    cycleColor,
    drawingCanvasRef,
    handleCameraError,
    handleCameraReady,
    isLoading: tracking.mode === 'loading',
    isRunning,
    savePhoto,
    startCamera,
    stopCamera,
    strokeCount,
    tracking,
    webcamRef,
  }
}

function hasNewVideoFrame(video, lastVideoTime) {
  return (
    video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
    video.videoWidth > 0 &&
    video.currentTime !== lastVideoTime
  )
}

function createSearchingStatus() {
  return {
    ...READY_STATUS,
    mode: 'searching',
    label: 'Looking for hand',
  }
}

function createTrackingStatus(results, gesture) {
  const hand = results.handednesses?.[0]?.[0]

  return {
    mode: 'tracking',
    label: gesture.isPinching ? 'Drawing' : gesture.name,
    hand: hand?.categoryName ?? 'Hand',
    confidence: hand?.score ?? gesture.grip,
    gesture: gesture.name,
    pinching: gesture.isPinching,
  }
}

function createErrorStatus(label) {
  return {
    ...READY_STATUS,
    mode: 'error',
    label,
  }
}

function getCameraErrorLabel(error) {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return 'Camera blocked'
  }

  return 'Tracking failed'
}
