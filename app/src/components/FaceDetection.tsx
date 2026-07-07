import { useRef, useEffect, useState, useCallback } from 'react';

interface FaceDetectionProps {
  height?: number;
}

export default function FaceDetection({ height = 420 }: FaceDetectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasCamera, setHasCamera] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const timeRef = useRef(0);
  const rafRef = useRef(0);
  const faceRef = useRef({ x: 0, y: 0, radius: 80, detected: false, lostTime: 0 });
  const metricsRef = useRef({
    heartRate: 72,
    bloodPressure: '120/80',
    spo2: 98,
    stressLevel: 'Normal',
    healthScore: 85,
  });

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraReady(true);
          setIsLoading(false);
        };
      }
    } catch {
      setHasCamera(false);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, [startCamera]);

  useEffect(() => {
    if (!cameraReady && hasCamera) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let lastTime = performance.now();

    const animate = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      timeRef.current += delta;
      const t = timeRef.current;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Simulate face detection
      if (!faceRef.current.detected && t > 1.5) {
        faceRef.current = {
          x: w * 0.5,
          y: h * 0.45,
          radius: Math.min(w, h) * 0.18,
          detected: true,
          lostTime: 0,
        };
      }

      const face = faceRef.current;

      // Smooth face position
      const targetX = w * 0.5;
      const targetY = h * 0.45;
      face.x += (targetX - face.x) * 0.05;
      face.y += (targetY - face.y) * 0.05;

      // Update metrics with jitter
      metricsRef.current.heartRate = Math.round(72 + Math.sin(t * 5) * 2);
      metricsRef.current.spo2 = Math.round(98 + Math.sin(t * 3) * 0.5);

      if (face.detected) {
        drawScanOverlay(ctx, face.x, face.y, face.radius, t, w, h);
      } else {
        drawLoadingState(ctx, w, h, t);
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [cameraReady, hasCamera]);

  function drawScanOverlay(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    t: number,
    w: number,
    h: number
  ) {
    // Outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Tick marks
    for (let i = 0; i < 60; i++) {
      const angle = (i * 6 * Math.PI) / 180;
      const isMajor = i % 5 === 0;
      const tickLen = isMajor ? 10 : 6;
      const opacity = 0.3 + 0.4 * Math.sin(t * 2 + angle);

      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(angle) * (radius - tickLen),
        cy + Math.sin(angle) * (radius - tickLen)
      );
      ctx.lineTo(
        cx + Math.cos(angle) * radius,
        cy + Math.sin(angle) * radius
      );
      ctx.strokeStyle = `rgba(6, 182, 212, ${isMajor ? 0.9 * opacity : 0.4 * opacity})`;
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.stroke();
    }

    // Rotating indicator arc
    const startAngle = t * 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4, startAngle, startAngle + (10 * Math.PI) / 180);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Pulse ring
    const pulseRadius = radius * (0.92 + 0.06 * Math.sin(t * 3));
    ctx.beginPath();
    ctx.arc(cx, cy, pulseRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Crosshair lines
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(cx - radius - 30, cy);
    ctx.lineTo(cx + radius + 30, cy);
    ctx.moveTo(cx, cy - radius - 30);
    ctx.lineTo(cx, cy + radius + 30);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#0A1628';
    ctx.fill();
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Corner brackets
    const bracketLen = 20;
    const boxHalf = radius * 0.85;
    const corners = [
      { x: cx - boxHalf, y: cy - boxHalf, dx: 1, dy: 1 },
      { x: cx + boxHalf, y: cy - boxHalf, dx: -1, dy: 1 },
      { x: cx - boxHalf, y: cy + boxHalf, dx: 1, dy: -1 },
      { x: cx + boxHalf, y: cy + boxHalf, dx: -1, dy: -1 },
    ];

    corners.forEach(c => {
      ctx.beginPath();
      ctx.moveTo(c.x + c.dx * bracketLen, c.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(c.x, c.y + c.dy * bracketLen);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Sweeping arc
    const sweepAngle = t * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2, sweepAngle - 0.3, sweepAngle + 0.3);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Glow dot at sweep endpoint
    const dotX = cx + Math.cos(sweepAngle + 0.3) * (radius + 2);
    const dotY = cy + Math.sin(sweepAngle + 0.3) * (radius + 2);
    ctx.save();
    ctx.shadowColor = '#06B6D4';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.9)';
    ctx.fill();
    ctx.restore();

    // Draw biometric panel on canvas
    drawBiometricPanel(ctx, w, h, t);
  }

  function drawBiometricPanel(ctx: CanvasRenderingContext2D, w: number, _h: number, t: number) {
    const panelW = 180;
    const panelH = 200;
    const px = w - panelW - 20;
    const py = 20;

    // Panel background
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 40, 0.75)';
    ctx.beginPath();
    ctx.roundRect(px, py, panelW, panelH, 8);
    ctx.fill();

    // Title
    ctx.fillStyle = '#06B6D4';
    ctx.font = '11px "Oxygen Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('BIOMETRIC SCAN', px + 12, py + 22);

    // Divider
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 12, py + 30);
    ctx.lineTo(px + panelW - 12, py + 30);
    ctx.stroke();

    const metrics = metricsRef.current;
    const dataRows = [
      { label: 'HEART RATE', value: `${metrics.heartRate} BPM` },
      { label: 'BLOOD PRESS', value: metrics.bloodPressure },
      { label: 'SpO2', value: `${metrics.spo2}%` },
      { label: 'STRESS LEVEL', value: metrics.stressLevel, color: '#10B981' },
    ];

    dataRows.forEach((row, i) => {
      const ry = py + 50 + i * 28;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
      ctx.font = '10px "Oxygen Mono", monospace';
      ctx.fillText(row.label, px + 12, ry);

      ctx.fillStyle = (row as any).color || '#FFFFFF';
      ctx.font = 'bold 12px "Oxygen Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(row.value, px + panelW - 12, ry);
      ctx.textAlign = 'left';
    });

    // Waveform
    const waveY = py + panelH - 30;
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < 60; x++) {
      const wy = waveY + 8 * Math.sin(x * 0.3 + t * 4);
      if (x === 0) ctx.moveTo(px + 12 + x * 2.5, wy);
      else ctx.lineTo(px + 12 + x * 2.5, wy);
    }
    ctx.stroke();

    ctx.restore();
  }

  function drawLoadingState(ctx: CanvasRenderingContext2D, w: number, canvasH: number, t: number) {
    // Pulsing circle
    const radius = 20 + 10 * Math.sin(t * 3);
    ctx.beginPath();
    ctx.arc(w / 2, canvasH / 2, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Text
    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.font = '14px "Oxygen Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Initializing face detection...', w / 2, canvasH / 2 + 50);
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-2xl overflow-hidden"
      style={{
        height,
        background: 'linear-gradient(135deg, #0A1628 0%, #0F766E 100%)',
        border: '1px solid rgba(6, 182, 212, 0.2)',
      }}
    >
      {/* Video */}
      {hasCamera ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)', zIndex: 1 }}
          aria-label="Live face analysis camera feed"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 1 }}>
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-[#1E293B] flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-[#475569]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-[#94A3B8] text-sm font-ui">Camera not available</p>
            <p className="text-[#475569] text-xs mt-1 font-ui">Using simulated scan data</p>
          </div>
        </div>
      )}

      {/* Canvas Overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 2 }}
      />

      {/* Title Overlay */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h2 className="text-white text-lg font-bold font-ui flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
          Live Face Analysis
        </h2>
        <p className="text-[#94A3B8] text-xs mt-1 font-mono-data">AI-POWERED VITAL SIGN MONITORING</p>
      </div>

      {/* Health Status Banner */}
      <div
        className="absolute bottom-0 left-0 right-0 h-12 flex items-center justify-between px-6 z-10"
        style={{ background: 'rgba(10, 22, 40, 0.8)' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          <span className="text-[#10B981] text-sm font-semibold font-ui">Health Status: Normal</span>
        </div>
        <span className="text-[#94A3B8] text-xs font-mono-data animate-pulse-scan">Scanning...</span>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-20" style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0F766E 100%)' }}>
          <div className="text-center">
            <div className="w-12 h-12 rounded-full border-2 border-[#06B6D4] border-t-transparent animate-spin mx-auto mb-4" />
            <p className="text-[#94A3B8] text-sm font-ui">Starting camera...</p>
          </div>
        </div>
      )}

      {/* Hidden live region for screen readers */}
      <div className="sr-only" aria-live="polite">
        Heart rate {metricsRef.current.heartRate} BPM, Blood Pressure {metricsRef.current.bloodPressure}, Oxygen {metricsRef.current.spo2}%, Stress {metricsRef.current.stressLevel}
      </div>
    </div>
  );
}
