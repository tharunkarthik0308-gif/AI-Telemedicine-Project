import { useState, useRef, useEffect } from 'react';
import { JitsiMeeting } from "@jitsi/react-sdk";
import {
  Video, VideoOff, Mic, MicOff, PhoneOff, MessageSquare,
  ScreenShare, Users, Clock, Copy, CheckCircle
} from 'lucide-react';


export default function VideoCall() {
  const [inCall, setInCall] = useState(false);
  const startCall = () => {
    setInCall(true);
  };
  const joinCall = () => {
    setInCall(true);
  };
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);
  const [messages, setMessages] = useState([
    { id: '1', sender: 'Dr. Sarah Chen', text: 'Hello! How are you feeling today?', time: '10:00 AM', self: false },
    { id: '2', sender: 'You', text: 'Hi Doctor, I\'ve been having some chest pain.', time: '10:01 AM', self: true },
    { id: '3', sender: 'Dr. Sarah Chen', text: 'I see. Can you describe the pain? Is it sharp or dull?', time: '10:02 AM', self: false },
  ]);
  const [chatInput, setChatInput] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inCall) {
      timerRef.current = setInterval(() => {
        setCallDuration(d => d + 1);
      }, 1000);
      startCamera();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [inCall]);


  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      // Camera not available - show placeholder
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
  };

  const handleEndCall = () => {
    stopCamera();
    setInCall(false);
  };

  const formatDuration = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages([...messages, {
      id: Date.now().toString(),
      sender: 'You',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      self: true,
    }]);
    setChatInput('');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(
      'https://meet.jit.si/AIPulse-Room'
    );
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col">
      {!inCall ? (
        /* Pre-call Screen */
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-gradient-to-br from-[#06B6D4] to-[#0F766E] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Video className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-[#1E293B] mb-2 font-ui">Start Video Consultation</h1>
            <p className="text-sm text-[#64748B] mb-6 font-ui">Connect with your patient via secure video call. All calls are encrypted and HIPAA compliant.</p>

            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 mb-6 text-left">
              <label className="text-xs font-semibold text-[#64748B] mb-2 block font-ui">Meeting Link</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value="https://meet.jit.si/AIPulse-Room"
                  className="flex-1 h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] font-mono-data outline-none"
                />
                <button
                  onClick={copyLink}
                  className="h-10 px-3 bg-[#F0F9FF] text-[#06B6D4] rounded-xl hover:bg-[#E0F2FE] transition-colors"
                  title="Copy link"
                >
                  {linkCopied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={startCall}
                className="px-8 py-3 bg-[#06B6D4] text-white rounded-xl text-sm font-semibold hover:bg-[#0891B2] transition-colors shadow-lg shadow-[#06B6D4]/25 font-ui flex items-center gap-2"
              >
                <Video className="w-4 h-4" />
                Start Call
              </button>
              <button
                onClick={joinCall}
                className="px-8 py-3 bg-[#F8FAFC] text-[#1E293B] border border-[#E2E8F0] rounded-xl text-sm font-semibold hover:bg-[#F1F5F9] transition-colors font-ui flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                Join Room
              </button>
            </div>

            {/* Recent Calls */}
            <div className="mt-8 text-left">
              <h3 className="text-sm font-bold text-[#1E293B] mb-3 font-ui">Recent Calls</h3>
              <div className="space-y-2">
                {[
                  { name: 'Alex Johnson', time: 'Today, 9:30 AM', duration: '25 min', avatar: '/images/patient-1.jpg' },
                  { name: 'Maria Garcia', time: 'Yesterday, 2:00 PM', duration: '40 min', avatar: '/images/patient-2.jpg' },
                  { name: 'Robert Kim', time: 'Feb 12, 11:00 AM', duration: '55 min', avatar: '/images/patient-3.jpg' },
                ].map((call, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-[#E2E8F0]">
                    <img src={call.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-[#1E293B] font-ui">{call.name}</p>
                      <p className="text-[10px] text-[#94A3B8] font-ui">{call.time}</p>
                    </div>
                    <span className="text-xs text-[#64748B] font-ui">{call.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Active Call */
        <div className="flex-1 h-[85vh] rounded-2xl overflow-hidden">

          <JitsiMeeting
            domain="meet.jit.si"
            roomName="AIPulse-Room"

            onReadyToClose={() => {
              setInCall(false);
            }}

            getIFrameRef={(iframeRef) => {
              iframeRef.style.height = "100%";
              iframeRef.style.width = "100%";
            }}

            configOverwrite={{
              startWithAudioMuted: false,
              startWithVideoMuted: false,
            }}

            interfaceConfigOverwrite={{
              SHOW_JITSI_WATERMARK: false,
              SHOW_BRAND_WATERMARK: false,
            }}
          />

        </div>
      )}
    </div>
  );
}
