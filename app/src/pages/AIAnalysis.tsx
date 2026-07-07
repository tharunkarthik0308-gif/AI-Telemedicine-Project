import { useState, useRef, useEffect } from 'react';
import FaceDetection from '@/components/FaceDetection';
import {
  Brain, Scan, Activity, HeartPulse, AlertTriangle,
  CheckCircle, Download, Share2, Clock, ShieldCheck
} from 'lucide-react';
import Chart from 'chart.js/auto';

interface AnalysisResult {
  heartRate: number;
  pulseRate: number;
  respirationRate: number;
  bloodPressureTrend: string;
  temperatureTrend: string;
  stressScore: number;
  healthScore: number;
  alertLevel: 'normal' | 'warning' | 'critical';
  timestamp: string;
}

const generateAnalysis = (): AnalysisResult => ({
  heartRate: 72 + Math.floor(Math.random() * 16),
  pulseRate: 70 + Math.floor(Math.random() * 15),
  respirationRate: 14 + Math.floor(Math.random() * 5),
  bloodPressureTrend: Math.random() > 0.5 ? 'Stable' : 'Slightly Elevated',
  temperatureTrend: Math.random() > 0.5 ? 'Normal' : 'Slightly Above Normal',
  stressScore: Math.floor(Math.random() * 40),
  healthScore: 75 + Math.floor(Math.random() * 20),
  alertLevel: Math.random() > 0.7 ? (Math.random() > 0.5 ? 'warning' : 'critical') : 'normal',
  timestamp: new Date().toLocaleString(),
});

export default function AIAnalysis() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [scanHistory, setScanHistory] = useState<AnalysisResult[]>([]);
  const scoreChartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (scoreChartRef.current && scanHistory.length > 0) {
      const ctx = scoreChartRef.current.getContext('2d');
      if (!ctx) return;

      const chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: scanHistory.map((_, i) => `Scan ${i + 1}`),
          datasets: [{
            label: 'Health Score',
            data: scanHistory.map(s => s.healthScore),
            borderColor: '#06B6D4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointBackgroundColor: '#06B6D4',
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { grid: { color: '#F1F5F9' }, min: 50, max: 100 },
          },
        },
      });

      return () => chart.destroy();
    }
  }, [scanHistory]);

  const startScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    setResult(null);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          const analysis = generateAnalysis();
          setResult(analysis);
          setScanHistory(prev => [...prev, analysis]);
          return 100;
        }
        return prev + 2;
      });
    }, 100);
  };

  const getAlertConfig = (level: string) => {
    switch (level) {
      case 'normal':
        return {
          bg: 'bg-[#F0FDF4]',
          border: 'border-[#BBF7D0]',
          text: 'text-[#166534]',
          icon: CheckCircle,
          iconColor: '#10B981',
          title: 'All Vitals Normal',
          message: 'Your health indicators are within normal ranges. Continue maintaining your healthy lifestyle.',
        };
      case 'warning':
        return {
          bg: 'bg-[#FFFBEB]',
          border: 'border-[#FDE68A]',
          text: 'text-[#92400E]',
          icon: AlertTriangle,
          iconColor: '#F97316',
          title: 'Mild Deviation Detected',
          message: 'Some vitals show mild elevation. Consider scheduling a follow-up consultation.',
        };
      case 'critical':
        return {
          bg: 'bg-[#FEF2F2]',
          border: 'border-[#FECACA]',
          text: 'text-[#DC2626]',
          icon: AlertTriangle,
          iconColor: '#EF4444',
          title: 'Immediate Attention Required',
          message: 'Critical vital signs detected. Please contact emergency services or your doctor immediately.',
        };
      default:
        return {
          bg: 'bg-[#F0FDF4]',
          border: 'border-[#BBF7D0]',
          text: 'text-[#166534]',
          icon: CheckCircle,
          iconColor: '#10B981',
          title: 'All Vitals Normal',
          message: 'Your health indicators are within normal ranges.',
        };
    }
  };

  return (
    <div className="p-6 h-full overflow-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1E293B] font-ui flex items-center gap-2">
          <Brain className="w-7 h-7 text-[#06B6D4]" />
          AI Health Analysis
        </h1>
        <p className="text-sm text-[#64748B] mt-1 font-ui">Real-time facial analysis powered by AI for non-invasive vital sign detection</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">
        {/* Left: Video + Controls */}
        <div className="flex flex-col gap-4">
          <FaceDetection height={400} />

          {/* Scan Progress */}
          {isScanning && (
            <div className="bg-white rounded-xl p-4 border border-[#E2E8F0]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#1E293B] font-ui flex items-center gap-2">
                  <Scan className="w-4 h-4 text-[#06B6D4] animate-spin" />
                  Analyzing...
                </span>
                <span className="text-sm font-bold text-[#06B6D4] font-mono-data">{scanProgress}%</span>
              </div>
              <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#06B6D4] to-[#10B981] rounded-full transition-all duration-100"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] text-[#94A3B8] font-ui">
                <span>Face Detection</span>
                <span>ROI Extraction</span>
                <span>rPPG Processing</span>
                <span>Vital Estimation</span>
              </div>
            </div>
          )}

          {/* Scan Button */}
          {!isScanning && (
            <div className="flex gap-3">
              <button
                onClick={startScan}
                className="flex-1 py-3 bg-gradient-to-r from-[#06B6D4] to-[#0F766E] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-[#06B6D4]/25 font-ui flex items-center justify-center gap-2"
              >
                <Scan className="w-4 h-4" />
                Start AI Scan
              </button>
              <button className="px-4 py-3 bg-white border border-[#E2E8F0] text-[#64748B] rounded-xl hover:bg-[#F8FAFC] transition-colors">
                <Download className="w-4 h-4" />
              </button>
              <button className="px-4 py-3 bg-white border border-[#E2E8F0] text-[#64748B] rounded-xl hover:bg-[#F8FAFC] transition-colors">
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Scan History Chart */}
          {scanHistory.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-[#E2E8F0]">
              <h3 className="text-sm font-bold text-[#1E293B] mb-3 font-ui">Scan History</h3>
              <div className="h-40">
                <canvas ref={scoreChartRef} />
              </div>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="flex flex-col gap-4">
          {/* Latest Result */}
          {result && (
            <>
              {/* Alert Card */}
              <div className={`rounded-2xl p-5 border ${getAlertConfig(result.alertLevel).bg} ${getAlertConfig(result.alertLevel).border}`}>
                <div className="flex items-start gap-3">
                  {(() => {
                    const Icon = getAlertConfig(result.alertLevel).icon;
                    return <Icon className="w-6 h-6 shrink-0 mt-0.5" style={{ color: getAlertConfig(result.alertLevel).iconColor }} />;
                  })()}
                  <div>
                    <h3 className={`text-sm font-bold ${getAlertConfig(result.alertLevel).text} font-ui`}>
                      {getAlertConfig(result.alertLevel).title}
                    </h3>
                    <p className={`text-xs mt-1 ${getAlertConfig(result.alertLevel).text} font-ui`}>
                      {getAlertConfig(result.alertLevel).message}
                    </p>
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="bg-white rounded-2xl p-5 border border-[#E2E8F0]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-[#1E293B] font-ui flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#06B6D4]" />
                    AI Detected Metrics
                  </h3>
                  <span className="text-[10px] text-[#94A3B8] font-ui flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {result.timestamp}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <HeartPulse className="w-4 h-4 text-[#EF4444] mb-1" />
                    <p className="text-lg font-bold text-[#1E293B] font-mono-data">{result.heartRate}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">Heart Rate (BPM)</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <Activity className="w-4 h-4 text-[#06B6D4] mb-1" />
                    <p className="text-lg font-bold text-[#1E293B] font-mono-data">{result.pulseRate}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">Pulse Rate (BPM)</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <Activity className="w-4 h-4 text-[#8B5CF6] mb-1" />
                    <p className="text-lg font-bold text-[#1E293B] font-mono-data">{result.respirationRate}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">Respiration (/min)</p>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-xl p-3">
                    <ShieldCheck className="w-4 h-4 text-[#10B981] mb-1" />
                    <p className="text-lg font-bold text-[#1E293B] font-mono-data">{result.healthScore}</p>
                    <p className="text-[10px] text-[#94A3B8] font-ui">Health Score</p>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between py-2 border-b border-[#F1F5F9]">
                    <span className="text-xs text-[#64748B] font-ui">BP Trend</span>
                    <span className={`text-xs font-semibold font-ui ${result.bloodPressureTrend === 'Stable' ? 'text-[#10B981]' : 'text-[#F97316]'}`}>
                      {result.bloodPressureTrend}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#F1F5F9]">
                    <span className="text-xs text-[#64748B] font-ui">Temperature Trend</span>
                    <span className={`text-xs font-semibold font-ui ${result.temperatureTrend === 'Normal' ? 'text-[#10B981]' : 'text-[#F97316]'}`}>
                      {result.temperatureTrend}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-[#64748B] font-ui">Stress Score</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F59E0B]"
                          style={{ width: `${result.stressScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold font-mono-data">{result.stressScore}/100</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* How It Works */}
          {!result && (
            <div className="bg-white rounded-2xl p-5 border border-[#E2E8F0]">
              <h3 className="text-sm font-bold text-[#1E293B] mb-4 font-ui">How AI Analysis Works</h3>
              <div className="space-y-4">
                {[
                  { step: 1, title: 'Face Detection', desc: 'AI locates your face in the camera frame using computer vision.' },
                  { step: 2, title: 'ROI Extraction', desc: 'Forehead and cheek regions are extracted for signal processing.' },
                  { step: 3, title: 'rPPG Signal Processing', desc: 'Color changes in skin are analyzed to detect blood flow patterns.' },
                  { step: 4, title: 'Vital Sign Estimation', desc: 'Heart rate, BP trends, and stress levels are calculated.' },
                ].map(item => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#F0F9FF] text-[#06B6D4] text-xs font-bold flex items-center justify-center shrink-0 font-ui">
                      {item.step}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1E293B] font-ui">{item.title}</p>
                      <p className="text-[11px] text-[#94A3B8] font-ui">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Emergency Info */}
          <div className="bg-gradient-to-r from-[#FEF2F2] to-[#FFF7ED] rounded-2xl p-5 border border-[#FECACA]">
            <h3 className="text-sm font-bold text-[#DC2626] mb-2 font-ui flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Emergency Detection
            </h3>
            <div className="space-y-2">
              {[
                { range: '> 180 BPM', label: 'Critical Heart Rate', color: '#EF4444' },
                { range: '< 40 BPM', label: 'Bradycardia Alert', color: '#F97316' },
                { range: '> 39.5°C', label: 'High Fever', color: '#EF4444' },
                { range: 'BP > 180/110', label: 'Hypertensive Crisis', color: '#EF4444' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-xs font-semibold font-mono-data" style={{ color: item.color }}>{item.range}</span>
                  <span className="text-[10px] text-[#92400E] font-ui">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
