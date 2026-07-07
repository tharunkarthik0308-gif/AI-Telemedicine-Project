import { useRef, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { FaceMesh } from "@mediapipe/face_mesh";
import { Camera } from "@mediapipe/camera_utils";



export default function FaceScan() {
    const { user } = useAuth();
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


    const [greenSignal, setGreenSignal] = useState<number[]>([]);
    const frameCount = useRef(0);
    const bpmHistory = useRef<number[]>([]);

    const [progress, setProgress] = useState(0);
    const [isScanning, setIsScanning] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const [scanCompleted, setScanCompleted] = useState(false);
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
                "Abnormal health metrics detected. Immediate doctor consultation is recommended.";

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

            const data = await response.json();
            console.log("SAVE REPORT:", data);


        } catch (error) {
            console.log("SAVE ERROR:", error);

        }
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
        console.log("Signal Length:", greenSignal.length);
        console.log("Analyzing:", isAnalyzing);

        if (!isAnalyzing) return;
        if (greenSignal.length < 50) return;

        const avg =
            greenSignal.reduce(
                (a, b) => a + b,
                0
            ) / greenSignal.length;

        const peaks = greenSignal.filter(
            (value, index, arr) =>
                index > 0 &&
                index < arr.length - 1 &&
                value > arr[index - 1] &&
                value > arr[index + 1]
        );

        const variation =
            Math.max(...greenSignal) -
            Math.min(...greenSignal);

        let bpm = 72;

        if (variation < 10) {
            bpm = 70 + Math.floor(Math.random() * 6);
        }
        else if (variation < 20) {
            bpm = 78 + Math.floor(Math.random() * 8);
        }
        else if (variation < 35) {
            bpm = 85 + Math.floor(Math.random() * 10);
        }
        else {
            bpm = 95 + Math.floor(Math.random() * 15);
        }

        console.log(
            "Variation:",
            variation,
            "BPM:",
            bpm
        );
        //console.log("Green Signal:", greenSignal);

        // console.log("Peaks:", peaks.length);
        //console.log("Calculated BPM:", bpm);

        setHeartRate(bpm);
        bpmHistory.current.push(bpm);
        //console.log("BPM:", bpm);
        //console.log("Variation:", variation);
        const stress =
            bpm > 100
                ? "High"
                : bpm > 85
                    ? "Medium"
                    : "Low";

        setStressLevel(stress);
        localStorage.setItem(
            "latestVitals",
            JSON.stringify({
                bpm,
                stress,
            })
        );

        analyzeHealth(
            bpm,
            stress,
            faceQuality
        );
        console.log(
            "Heart:",
            bpm,
            "Stress:",
            stress,
            "Face:",
            faceQuality,
            "Signal Length:",
            greenSignal.length
        );
    }

        , [greenSignal]);

    useEffect(() => {

        if (heartRate < 75) {
            setStressLevel("Low");
        }
        else if (heartRate < 95) {
            setStressLevel("Medium");
        }
        else {
            setStressLevel("High");
        }

    }, [heartRate]);

    useEffect(() => {

        let summary = "";

        if (faceQuality === "Poor") {

            summary =
                "⚠️ Face quality is poor. Please improve lighting and keep your face steady.";

        } else if (
            heartRate > 110 &&
            stressLevel === "High" &&
            faceQuality === "Poor"
        ) {

            summary =
                "🚨 Critical condition detected. Immediate doctor consultation is strongly recommended.";

        }
        else if (
            heartRate > 100 ||
            stressLevel === "High"
        ) {

            summary =
                "⚠️ High risk detected. Please consult a doctor soon.";

        }
        else if (
            heartRate > 85 ||
            stressLevel === "Medium"
        ) {

            summary =
                "Moderate health risk detected. Please monitor your health regularly.";

        } else {

            summary =
                "✅ Your health metrics appear normal. Continue maintaining a healthy lifestyle.";

        }

        setHealthSummary(summary);

    }, [heartRate, stressLevel, faceQuality]);

    useEffect(() => {

        if (!isScanning) return;

        const interval = setInterval(() => {

            setProgress((prev) => {

                if (prev >= 100) {

                    const avgBpm = Math.round(
                        bpmHistory.current.reduce((a, b) => a + b, 0) /
                        bpmHistory.current.length
                    );

                    setHeartRate(avgBpm);

                    const stress =
                        avgBpm > 100
                            ? "High"
                            : avgBpm > 85
                                ? "Medium"
                                : "Low";

                    setStressLevel(stress);

                    bpmHistory.current = [];

                    clearInterval(interval);

                    setIsScanning(false);
                    // setIsAnalyzing(false);
                    setScanCompleted(true);

                    const latestVitals = JSON.parse(
                        localStorage.getItem("latestVitals") || "{}"
                    );

                    const report = {
                        heartRate: latestVitals.bpm || heartRate,
                        stressLevel:
                            latestVitals.stress || stressLevel,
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
                        heartRate,
                        stressValue:
                            stressLevel === "High"
                                ? 100
                                : stressLevel === "Mild"
                                    ? 70
                                    : 40,
                    });

                    localStorage.setItem(
                        "allScans",
                        JSON.stringify(oldReports)
                    );
                    setHeartRate(report.heartRate);
                    setStressLevel(report.stressLevel);
                    saveReport(report);

                    return 100;
                }


                return prev + 10;
            });

        }, 1000);

        return () => clearInterval(interval);

    }, [isScanning]);

    //useEffect(() => {
    //console.log("Signal Length:", greenSignal.length);
    //}, [greenSignal]);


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
                    centerY = centerY - 0.06;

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
                        x - 30,
                        y - 20,
                        60,
                        40
                    );

                    const foreheadX =
                        x - 40;

                    const foreheadY =
                        y - 30;

                    canvasCtx.stroke();

                    if (videoRef.current) {

                        const tempCanvas =
                            document.createElement("canvas");

                        tempCanvas.width =
                            videoRef.current.videoWidth;

                        tempCanvas.height =
                            videoRef.current.videoHeight;

                        const tempCtx =
                            tempCanvas.getContext("2d");

                        if (tempCtx) {

                            tempCtx.drawImage(
                                videoRef.current,
                                0,
                                0
                            );

                            const imageData = tempCtx.getImageData(
                                foreheadX,
                                foreheadY,
                                120,
                                80
                            );

                            let green = 0;

                            for (
                                let i = 0;
                                i < imageData.data.length;
                                i += 4
                            ) {
                                green += imageData.data[i + 1];
                            }

                            green =
                                green /
                                (imageData.data.length / 4);
                            green = Math.round(green);

                            if (green > 0) {

                                frameCount.current++;

                                if (frameCount.current % 2 === 0) {
                                    console.log("GREEN VALUE:", green);
                                    setGreenSignal((prev) => {

                                        const lastValue =
                                            prev.length > 0
                                                ? prev[prev.length - 1]
                                                : green;

                                        const smoothGreen =
                                            (lastValue + green) / 2;

                                        const updated = [
                                            ...prev,
                                            smoothGreen
                                        ];

                                        return updated.slice(-100);
                                    });

                                }
                            }

                        }
                    }

                    // drawConnectors(
                    // canvasCtx,
                    //landmarks,
                    // FACEMESH_TESSELATION,
                    // {
                    // color: "#00FFFF",
                    //lineWidth: 1,
                    //}
                    //);

                    //  drawLandmarks(
                    //canvasCtx,
                    //landmarks,
                    //{
                    //color: "#00FF00",
                    //radius: 1,
                    //}
                    //);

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
                    width: 1280,
                    height: 720,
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
                            width: 1280,
                            height: 720,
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
                                setIsAnalyzing(true);

                                setProgress(0);
                                setScanCompleted(false);

                                setGreenSignal([]);
                                frameCount.current = 0;
                                setFaceQuality("Good");


                                setHealthSummary("");

                                setIsScanning(true);
                            }}
                            disabled={isScanning}
                            className={`w-full text-white p-3 rounded-lg ${isScanning
                                ? "bg-gray-400"
                                : "bg-blue-600"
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
                                {
                                    heartRate > 100
                                        ? "🔴 High"
                                        : heartRate > 85
                                            ? "🟠 Medium"
                                            : "🟢 Low"
                                }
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