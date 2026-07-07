import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Activity, Mail, Lock, Eye, EyeOff, ArrowRight,
  Stethoscope, User
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate loading
    try {
  const response = await fetch("http://localhost:5000/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      role,
    }),
  });

  const data = await response.json();
  console.log("LOGIN RESPONSE:", data);

if (data.success) {

localStorage.setItem(
  "user",
  JSON.stringify(data.user)
);

window.location.href = "/";

  navigate("/");
}else {
    setError("Login failed");
  }
} catch (error) {
  setError("Server connection failed");
}
    setIsLoading(false);
  };


  return (
    <div className="min-h-screen w-full flex">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0F766E 100%)' }}>
        {/* Animated circles */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full border border-[#06B6D4]/20 animate-pulse-ring" />
          <div className="absolute top-1/3 left-1/3 w-48 h-48 rounded-full border border-[#06B6D4]/15 animate-pulse-ring" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-1/4 right-1/4 w-56 h-56 rounded-full border border-[#06B6D4]/10 animate-pulse-ring" style={{ animationDelay: '2s' }} />
          {/* Grid pattern */}
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(6, 182, 212, 0.1) 1px, transparent 0)',
            backgroundSize: '40px 40px',
          }} />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#0F766E] flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold text-white font-ui">AI Pulse</span>
          </div>

          <h2 className="text-4xl font-bold text-white mb-4 font-ui leading-tight">
            AI-Powered<br />Healthcare
          </h2>
          <p className="text-lg text-[#94A3B8] mb-8 font-ui max-w-md">
            Advanced telemedicine platform with real-time face analysis, vital sign monitoring, and seamless doctor-patient communication.
          </p>

          <div className="space-y-4">
            {[
              { icon: '🎯', title: 'AI Face Analysis', desc: 'Non-invasive vital sign detection' },
              { icon: '📹', title: 'Video Consultation', desc: 'HD video calls with patients' },
              { icon: '📊', title: 'Health Analytics', desc: 'Comprehensive health trends' },
              { icon: '🔔', title: 'Smart Alerts', desc: 'Real-time emergency detection' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <span className="text-2xl">{feature.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-white font-ui">{feature.title}</p>
                  <p className="text-xs text-[#94A3B8] font-ui">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] p-6">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#0F766E] flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1E293B] font-ui">AI Pulse</span>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#E2E8F0]">
            <h1 className="text-2xl font-bold text-[#1E293B] mb-1 font-ui">Welcome back</h1>
            <p className="text-sm text-[#64748B] mb-6 font-ui">Sign in to your account to continue</p>

            {/* Role Selection */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setRole('patient')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors font-ui ${
                  role === 'patient'
                    ? 'bg-[#F0F9FF] text-[#06B6D4] border-2 border-[#06B6D4]'
                    : 'bg-[#F8FAFC] text-[#64748B] border-2 border-[#E2E8F0]'
                }`}
              >
                <User className="w-4 h-4" />
                Patient
              </button>
              <button
                onClick={() => setRole('doctor')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-colors font-ui ${
                  role === 'doctor'
                    ? 'bg-[#F0F9FF] text-[#06B6D4] border-2 border-[#06B6D4]'
                    : 'bg-[#F8FAFC] text-[#64748B] border-2 border-[#E2E8F0]'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                Doctor
              </button>
            </div>


            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] transition-shadow font-ui"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-11 pl-10 pr-10 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] transition-shadow font-ui"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs text-[#DC2626] font-ui">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 bg-gradient-to-r from-[#06B6D4] to-[#0F766E] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-[#06B6D4]/25 font-ui flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-[#64748B] font-ui">
                Don&apos;t have an account?{' '}
                <button
                  onClick={() => navigate('/register')}
                  className="text-[#06B6D4] font-semibold hover:underline"
                >
                  Create Account
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
