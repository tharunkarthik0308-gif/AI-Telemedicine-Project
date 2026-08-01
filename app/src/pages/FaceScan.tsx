import { useRef, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { FaceMesh } from "@mediapipe/face_mesh";
import { Camera } from "@mediapipe/camera_utils";



export default function FaceScan() {
    console.log("FaceScan Loaded");
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const canvasGraphRef = useRef<HTMLCanvasElement>(null);

    const [faceDetected, setFaceDetected] = useState(false);
    const faceDetectedRef = useRef(false);
    const [heartRate, setHeartRate] = useState(72);

    const [stressLevel, setStressLevel] = useState("Normal");
    const [faceQuality, setFaceQuality] = useState("Good");
    const [riskLevel, setRiskLevel] = useState("Low");
    const [healthSummary, setHealthSummary] = useState("");

    const faceQualityRef = useRef("Good");

    const faceMeshRef = useRef<any>(null);
    const cameraRef = useRef<any>(null);
    const tempCanvasRef = useRef<HTMLCanvasElement | null>(null);


    const [greenSignal, setGreenSignal] = useState<number[]>([]);
    const frameCount = useRef(0);
    const bpmHistory = useRef<number[]>([]);
    const greenSignalRef = useRef<number[]>([]);

    const [progress, setProgress] = useState(0);
    const [isScanning, setIsScanning] = useState(false);
    const isScanningRef = useRef(false);

    const [scanCompleted, setScanCompleted] = useState(false);
    const scanStartTime = useRef<number>(0);

    useEffect(() => {
        isScanningRef.current = isScanning;
    }, [isScanning]);

    const analyzeHealth = (
        bpm: number,
        stress: string,
        quality: string
    ) => {

        let risk = "Low";
        let summary = "";

        if (
            bpm > 100 ||
            stress === "High" ||
            quality === "Poor"
        ) {

            risk = "High";

            summary =
                "Elevated readings detected. Please repeat the scan after resting for 5 minutes. If the readings remain elevated or you have symptoms, consult a healthcare professional.";

        } else if (
            bpm > 85 ||
            stress === "Medium"
        ) {

            risk = "Medium";

            summary =
                "Moderate health risk detected. Please monitor your health regularly.";

        } else {

            risk = "Low";

            summary =
                "Your health metrics appear normal. Continue maintaining a healthy lifestyle.";

        }

        setRiskLevel(risk);
        setHealthSummary(summary);
    };

    const saveReport = async (reportData: any) => {

        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        try {

            const response = await fetch(
                "http://localhost:5000/save-scan-report",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        userId: user?._id || user?.id,
                        heartRate: reportData.heartRate,
                        stressLevel: reportData.stressLevel,
                        faceQuality: reportData.faceQuality,

                        riskLevel:
                            reportData.heartRate > 100
                                ? "High"
                                : reportData.heartRate > 85
                                    ? "Medium"
                                    : "Low"
                    }),
                }
            );

            await response.json();

        } catch (error) {
            console.error("Failed to save scan report:", error);
        }
    };

    // ============================================================
    // SIGNAL PROCESSING PIPELINE (rPPG)
    // Raw Green Signal -> Discard warm-up -> Detrend -> Smooth ->
    // Adaptive Peak Detection -> BPM
    // ============================================================
    const analyzeSignal = (rawSignal: number[]) => {

        if (rawSignal.length < 60)
            return;

        // Discard first ~10 samples: camera auto-exposure/white-balance
        // still stabilizing right after scan starts, these are garbage.
        const signal = rawSignal.slice(10);

        const scanDuration =
            (Date.now() - scanStartTime.current) / 1000;

        const effectiveFps =
            greenSignalRef.current.length / scanDuration;


        // ---- STEP 1: Detrend (remove slow drift / lighting changes) ----
        // Subtract a local moving-average baseline (~1 sec window).
        // This acts like a high-pass filter - kills slow drift, keeps
        // the fast pulse-driven variation.
        const baselineWindow = Math.max(
            5,
            Math.round(effectiveFps * 1)
        );

        const detrended: number[] = [];

        for (let i = 0; i < signal.length; i++) {
            const start = Math.max(0, i - baselineWindow);
            const end = Math.min(signal.length, i + baselineWindow + 1);
            const windowSlice = signal.slice(start, end);
            const localAvg =
                windowSlice.reduce((a, b) => a + b, 0) / windowSlice.length;
            detrended.push(signal[i] - localAvg);
        }

        // ---- STEP 2: Smooth (remove high-frequency camera noise) ----
        const filteredSignal = detrended.map(
            (value, index, arr) => {
                if (index === 0 || index === arr.length - 1)
                    return value;

                return (
                    arr[index - 1] +
                    value +
                    arr[index + 1]
                ) / 3;
            }
        );

        // ---- STEP 3: Windowed frequency analysis (multiple estimates -> stable) ----
        // Instead of one frequency-scan over the whole signal, split it into
        // overlapping ~8-second windows. Each window gives its own BPM
        // estimate. A single noisy segment (blink, small movement) can
        // throw off one window, but taking the MEDIAN across all windows
        // cancels that out - this is the real stability fix.
        const windowSeconds = 8;
        const windowSize = Math.min(
            filteredSignal.length,
            Math.max(30, Math.round(effectiveFps * windowSeconds))
        );
        const stepSize = Math.max(1, Math.floor(windowSize / 2));

        const bpmEstimates: number[] = [];

        for (
            let start = 0;
            start + windowSize <= filteredSignal.length;
            start += stepSize
        ) {
            const segment = filteredSignal.slice(start, start + windowSize);
            const segN = segment.length;

            const windowedSegment = segment.map((value, i) => {
                const w = 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (segN - 1));
                return value * w;
            });

            let segBestFreq = 1.2;
            let segBestPower = -Infinity;

            for (let freqHz = 0.8; freqHz <= 3.0; freqHz += 0.02) {
                let real = 0;
                let imag = 0;

                for (let i = 0; i < windowedSegment.length; i++) {
                    const t = i / effectiveFps;
                    const angle = 2 * Math.PI * freqHz * t;
                    real += windowedSegment[i] * Math.cos(angle);
                    imag += windowedSegment[i] * Math.sin(angle);
                }

                const power = real * real + imag * imag;

                if (power > segBestPower) {
                    segBestPower = power;
                    segBestFreq = freqHz;
                }
            }

            bpmEstimates.push(Math.round(segBestFreq * 60));
        }


        let bpm: number;

        if (bpmEstimates.length > 0) {
            const sorted = [...bpmEstimates].sort((a, b) => a - b);
            const mid = Math.floor(sorted.length / 2);

            bpm =
                sorted.length % 2 === 0
                    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
                    : sorted[mid];
        } else {
            const N = filteredSignal.length;
            const windowedSignal = filteredSignal.map((value, i) => {
                const w = 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (N - 1));
                return value * w;
            });

            let fallbackFreq = 1.2;
            let fallbackPower = -Infinity;

            for (let freqHz = 0.8; freqHz <= 3.0; freqHz += 0.02) {
                let real = 0;
                let imag = 0;

                for (let i = 0; i < windowedSignal.length; i++) {
                    const t = i / effectiveFps;
                    const angle = 2 * Math.PI * freqHz * t;
                    real += windowedSignal[i] * Math.cos(angle);
                    imag += windowedSignal[i] * Math.sin(angle);
                }

                const power = real * real + imag * imag;

                if (power > fallbackPower) {
                    fallbackPower = power;
                    fallbackFreq = freqHz;
                }
            }

            bpm = Math.round(fallbackFreq * 60);
        }

        // Physiologically valid range sanity check (not a fake-forcing clamp)
        bpm = Math.max(40, Math.min(180, bpm));



        bpmHistory.current.push(bpm);

        const validBpms =
            bpmHistory.current.filter(
                value => value >= 40 && value <= 180
            );

        const averageBpm = Math.round(
            validBpms.reduce((a, b) => a + b, 0) /
            validBpms.length
        );

        const recentBpms = validBpms.slice(-5);

        const stableBpm = Math.round(
            recentBpms.reduce((a, b) => a + b, 0) /
            recentBpms.length
        );

        setHeartRate(stableBpm);

        const stress =
            averageBpm > 95
                ? "High"
                : averageBpm > 80
                    ? "Medium"
                    : "Low";

        setStressLevel(stress);

        analyzeHealth(
            averageBpm,
            stress,
            faceQualityRef.current
        );
        return {
            bpm: stableBpm,
            stress
        };
    };

    useEffect(() => {
        const canvas = canvasGraphRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.beginPath();

        greenSignal.forEach((value, index) => {

            const x =
                (index / greenSignal.length) *
                canvas.width;

            const y =
                canvas.height -
                (value / 255) *
                canvas.height;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

        });

        ctx.strokeStyle = "#00ff00";
        ctx.lineWidth = 2;
        ctx.stroke();

    }, [greenSignal]);


    useEffect(() => {

        if (!isScanning) return;

        const interval = setInterval(() => {

            setProgress((prev) => {

                if (prev >= 100) {

                    const result = analyzeSignal(greenSignalRef.current);

                    if (result) {
                        setHeartRate(result.bpm);
                        setStressLevel(result.stress);
                    }

                    clearInterval(interval);

                    setIsScanning(false);

                    setScanCompleted(true);

                    const report = {
                        heartRate: result ? result.bpm : heartRate,
                        stressLevel: result ? result.stress : stressLevel,
                        faceQuality,
                    };

                    localStorage.setItem(
                        "latestScan",
                        JSON.stringify(report)
                    );
                    const oldReports = JSON.parse(
                        localStorage.getItem("allScans") || "[]"
                    );

                    oldReports.push({
                        date: new Date().toLocaleDateString(),
                        heartRate: report.heartRate,
                        stressValue:
                            report.stressLevel === "High"
                                ? 100
                                : report.stressLevel === "Medium"
                                    ? 70
                                    : 40,
                    });

                    localStorage.setItem(
                        "allScans",
                        JSON.stringify(oldReports)
                    );
                    setHeartRate(report.heartRate);
                    setStressLevel(report.stressLevel);

                    analyzeHealth(
                        report.heartRate,
                        report.stressLevel,
                        faceQuality
                    );

                    saveReport(report);

                    // reset only signal
                    setGreenSignal([]);
                    greenSignalRef.current = [];
                    frameCount.current = 0;
                    bpmHistory.current = [];

                    return 100;
                }

                return prev + 5;
            });

        }, 1000);

        return () => clearInterval(interval);

    }, [isScanning]);


    useEffect(() => {

        faceMeshRef.current = new FaceMesh({
            locateFile: (file) =>
                `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
        });

        faceMeshRef.current.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5,
        });

        faceMeshRef.current.onResults((results) => {

            const canvasElement = canvasRef.current;

            if (!canvasElement) return;

            const canvasCtx =
                canvasElement.getContext("2d");

            if (!canvasCtx) return;

            canvasCtx.save();

            canvasCtx.clearRect(
                0,
                0,
                canvasElement.width,
                canvasElement.height
            );


            if (
                results.multiFaceLandmarks &&
                results.multiFaceLandmarks.length > 0
            ) {

                if (!faceDetectedRef.current) {
                    faceDetectedRef.current = true;
                    setFaceDetected(true);
                }

                if (faceQualityRef.current !== "Good") {
                    faceQualityRef.current = "Good";
                    setFaceQuality("Good");
                }


                for (const landmarks of results.multiFaceLandmarks) {
                    const leftForehead = landmarks[103];
                    const rightForehead = landmarks[332];
                    const topForehead = landmarks[10];

                    let centerX =
                        (leftForehead.x +
                            rightForehead.x +
                            topForehead.x) / 3;

                    let centerY =
                        (leftForehead.y +
                            rightForehead.y +
                            topForehead.y) / 3;

                    // box konjam mela poganum
                    centerY = centerY - 0.08;

                    // screen veliya pogama clamp pannudhu
                    centerX = Math.min(Math.max(centerX, 0.1), 0.9);
                    centerY = Math.min(Math.max(centerY, 0.1), 0.9);

                    const x =
                        centerX *
                        canvasElement.width;

                    const y =
                        centerY *
                        canvasElement.height;

                    canvasCtx.beginPath();

                    canvasCtx.strokeStyle = "#00FFFF";

                    canvasCtx.lineWidth = 3;

                    canvasCtx.rect(
                        x - 40,
                        y - 25,
                        80,
                        50
                    );

                    const foreheadX =
                        x - 40;

                    const foreheadY =
                        y - 30;

                    canvasCtx.stroke();

                    if (videoRef.current) {

                        if (!tempCanvasRef.current) {
                            tempCanvasRef.current = document.createElement("canvas");
                        }

                        const tempCanvas = tempCanvasRef.current;

                        tempCanvas.width =
                            videoRef.current.videoWidth;

                        tempCanvas.height =
                            videoRef.current.videoHeight;

                        const tempCtx = tempCanvas.getContext("2d");

                        if (tempCtx) {

                            tempCtx.drawImage(
                                videoRef.current,
                                0,
                                0
                            );

                            const safeX = Math.max(
                                0,
                                Math.min(
                                    foreheadX,
                                    tempCanvas.width - 50
                                )
                            );

                            const safeY = Math.max(
                                0,
                                Math.min(
                                    foreheadY,
                                    tempCanvas.height - 80
                                )
                            );

                            const imageData = tempCtx.getImageData(
                                safeX,
                                safeY,
                                100,
                                60
                            );

                            let green = 0;

                            for (
                                let i = 0;
                                i < imageData.data.length;
                                i += 4
                            ) {
                                green += imageData.data[i + 1];
                            }

                            // NOTE: intentionally NOT rounded here.
                            // Heartbeat-driven variation in the green
                            // channel is only ~0.1-2 units; rounding to
                            // an integer destroys that signal entirely.
                            green =
                                green /
                                (imageData.data.length / 4);

                            if (green > 120) {
                                faceQualityRef.current = "Excellent";
                                setFaceQuality("Excellent");
                            }
                            else if (green > 90) {
                                faceQualityRef.current = "Good";
                                setFaceQuality("Good");
                            }
                            else if (green > 60) {
                                faceQualityRef.current = "Average";
                                setFaceQuality("Average");
                            }
                            else {
                                faceQualityRef.current = "Poor";
                                setFaceQuality("Poor");
                            }


                            if (green > 0 && isScanningRef.current) {
                                frameCount.current++;

                                setGreenSignal((prev) => {

                                    const updated = [
                                        ...prev,
                                        green
                                    ];
                                    greenSignalRef.current = updated.slice(-1000);

                                    return updated.slice(-1000);
                                });
                            }

                        }
                    }

                }

            } else {

                if (faceDetectedRef.current) {
                    faceDetectedRef.current = false;
                    setFaceDetected(false);
                }

                if (faceQualityRef.current !== "Poor") {
                    faceQualityRef.current = "Poor";
                    setFaceQuality("Poor");
                }

            }

            canvasCtx.restore();

        });

        navigator.mediaDevices
            .getUserMedia({
                video: {
                    width: 640,
                    height: 480,
                    facingMode: "user",
                },
            })
            .then((stream) => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;


                    setTimeout(() => {
                        if (videoRef.current && canvasRef.current) {

                            canvasRef.current.width =
                                videoRef.current.videoWidth;

                            canvasRef.current.height =
                                videoRef.current.videoHeight;

                        }
                    }, 1000);

                    cameraRef.current = new Camera(
                        videoRef.current,
                        {
                            onFrame: async () => {
                                if (videoRef.current) {
                                    await faceMeshRef.current.send({
                                        image: videoRef.current,
                                    });
                                }
                            },
                            width: 640,
                            height: 480,
                        }
                    );

                    cameraRef.current.start();
                }
            });



        return () => {
            frameCount.current = 0;

            if (cameraRef.current) {
                cameraRef.current.stop();
            }

            faceMeshRef.current.close();

            if (videoRef.current?.srcObject) {

                const tracks = (
                    videoRef.current.srcObject as MediaStream
                ).getTracks();

                tracks.forEach((track) => track.stop());
            }

        };
    }, []);


    return (
        <div className="p-6">

            <h1 className="text-3xl font-bold mb-6">
                AI Face Scan
            </h1>

            <div className="grid grid-cols-3 gap-6">

                <div className="col-span-2 relative">

                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-[500px] object-cover rounded-xl scale-x-[-1]"
                    />

                    <canvas
                        ref={canvasRef}
                        className="absolute top-0 left-0 w-full h-full scale-x-[-1]"
                    />

                </div>

                <div className="bg-white rounded-xl p-5 shadow">

                    <h2 className="text-xl font-bold mb-4">
                        Live Analysis
                    </h2>

                    <div className="space-y-4">
                        <button
                            onClick={() => {

                                if (!faceDetected) {
                                    alert("Please position your face inside the frame.");
                                    return;
                                }

                                setProgress(0);
                                setScanCompleted(false);

                                setGreenSignal([]);
                                greenSignalRef.current = [];
                                frameCount.current = 0;
                                bpmHistory.current = [];

                                setFaceQuality("Good");
                                setHeartRate(72);
                                setStressLevel("Normal");
                                setRiskLevel("Low");

                                setHealthSummary("");

                                scanStartTime.current = Date.now();
                                setIsScanning(true);
                            }}

                            disabled={isScanning}
                            className={`w-full text-white p-3 rounded-lg ${isScanning
                                ? "bg-gray-400 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700"
                                }`}
                        >
                            {isScanning ? "Scanning..." : "Start Scan"}
                        </button>

                        <div className="w-full bg-gray-200 rounded-full h-4 mt-4">

                            <div
                                className="bg-green-500 h-4 rounded-full"
                                style={{ width: `${progress}%` }}
                            />

                        </div>

                        <p className="text-center mt-2">
                            {progress}%
                        </p>

                        {scanCompleted && (
                            <div className="bg-green-100 text-green-700 p-3 rounded-lg text-center font-semibold">
                                ✅ Scan Completed Successfully
                            </div>
                        )}

                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p>Heart Rate</p>
                            <h3 className="text-2xl font-bold">
                                {heartRate} BPM
                            </h3>
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg">
                            <p>Stress Level</p>
                            <h3 className="text-2xl font-bold">
                                {stressLevel}
                            </h3>
                        </div>

                        <div className="bg-purple-50 p-4 rounded-lg">
                            <p>Face Quality</p>
                            <h3 className="text-2xl font-bold">
                                {faceQuality}
                            </h3>
                        </div>

                        <div className="bg-yellow-50 p-4 rounded-lg">

                            <p className="font-semibold mb-2">
                                AI Health Summary
                            </p>

                            <p>
                                {healthSummary}
                            </p>

                        </div>

                        <div className={`p-4 rounded-lg ${heartRate > 100
                            ? "bg-red-100"
                            : heartRate > 85
                                ? "bg-orange-100"
                                : "bg-green-100"
                            }`}>

                            <p className="font-semibold">
                                Risk Level
                            </p>

                            <h3 className="text-2xl font-bold">
                                {riskLevel === "High"
                                    ? "🔴 High"
                                    : riskLevel === "Medium"
                                        ? "🟠 Medium"
                                        : "🟢 Low"}
                            </h3>

                        </div>

                        <div
                            className={`p-4 rounded-lg text-white ${faceDetected
                                ? "bg-green-500"
                                : "bg-red-500"
                                }`}
                        >
                            {faceDetected
                                ? "✅ Face Detected"
                                : "❌ No Face Detected"}
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg">

                            <p className="mb-2 font-semibold">
                                Pulse Signal
                            </p>

                            <canvas
                                ref={canvasGraphRef}
                                width={300}
                                height={120}
                                className="border rounded"
                            />

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}