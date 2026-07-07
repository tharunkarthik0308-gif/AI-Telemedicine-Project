import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Activity, Mail, Lock, Eye, EyeOff, ArrowRight,
  User, Stethoscope, UserPlus, Hospital, CheckCircle
} from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  if (password !== confirmPassword) {
    setError('Passwords do not match');
    return;
  }

  try {
    setIsLoading(true);

    const response = await fetch("http://localhost:5000/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
  name,
  email,
  password,
  role,
  specialization,
  hospital
})
    });

    const data = await response.json();

    if (data.success) {
      setRegistered(true);
      setTimeout(() => navigate('/login'), 1500);
    } else {
      setError(data.message);
    }

  } catch (err) {
    setError("Server connection failed");
  }

  setIsLoading(false);
};

  return (
    <div className="min-h-screen w-full flex">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0F766E 100%)' }}>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full border border-[#06B6D4]/20 animate-pulse-ring" />
          <div className="absolute top-1/3 left-1/3 w-48 h-48 rounded-full border border-[#06B6D4]/15 animate-pulse-ring" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-1/4 right-1/4 w-56 h-56 rounded-full border border-[#06B6D4]/10 animate-pulse-ring" style={{ animationDelay: '2s' }} />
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
            Join the Future<br />of Healthcare
          </h2>
          <p className="text-lg text-[#94A3B8] mb-8 font-ui max-w-md">
            Create your account and start experiencing AI-powered health monitoring and telemedicine.
          </p>

          <div className="space-y-4">
            {[
              { step: 1, title: 'Choose Your Role', desc: 'Patient or Doctor' },
              { step: 2, title: 'Enter Your Details', desc: 'Name, email, and password' },
              { step: 3, title: 'Complete Profile', desc: 'Specialization and preferences' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-ui ${
                  step >= s.step ? 'bg-[#06B6D4] text-white' : 'bg-white/10 text-[#94A3B8]'
                }`}>
                  {step > s.step ? <CheckCircle className="w-4 h-4" /> : s.step}
                </div>
                <div>
                  <p className={`text-sm font-semibold font-ui ${step >= s.step ? 'text-white' : 'text-[#94A3B8]'}`}>{s.title}</p>
                  <p className="text-xs text-[#94A3B8] font-ui">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] p-6 overflow-auto">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#0F766E] flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1E293B] font-ui">AI Pulse</span>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#E2E8F0]">
            {registered ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-[#F0FDF4] rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-[#10B981]" />
                </div>
                <h2 className="text-xl font-bold text-[#1E293B] mb-2 font-ui">Account Created!</h2>
                <p className="text-sm text-[#64748B] font-ui">Redirecting to your dashboard...</p>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-[#1E293B] mb-1 font-ui">Create Account</h1>
                <p className="text-sm text-[#64748B] mb-6 font-ui">Get started with AI Pulse Healthcare</p>

                {step === 1 && (
                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-[#1E293B] font-ui">I am a...</p>
                    <button
                      onClick={() => { setRole('patient'); setStep(2); }}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                        role === 'patient'
                          ? 'border-[#06B6D4] bg-[#F0F9FF]'
                          : 'border-[#E2E8F0] hover:border-[#06B6D4]/50'
                      }`}
                    >
                      <div className="w-12 h-12 bg-[#F0F9FF] rounded-xl flex items-center justify-center">
                        <User className="w-6 h-6 text-[#06B6D4]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1E293B] font-ui">Patient</p>
                        <p className="text-xs text-[#64748B] font-ui">Monitor your health and consult doctors</p>
                      </div>
                    </button>

                    <button
                      onClick={() => { setRole('doctor'); setStep(2); }}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                        role === 'doctor'
                          ? 'border-[#06B6D4] bg-[#F0F9FF]'
                          : 'border-[#E2E8F0] hover:border-[#06B6D4]/50'
                      }`}
                    >
                      <div className="w-12 h-12 bg-[#F0F9FF] rounded-xl flex items-center justify-center">
                        <Stethoscope className="w-6 h-6 text-[#06B6D4]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1E293B] font-ui">Doctor</p>
                        <p className="text-xs text-[#64748B] font-ui">Manage patients and conduct consultations</p>
                      </div>
                    </button>
                  </div>
                )}

                {step === 2 && (
                  <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Full Name</label>
                      <div className="relative">
                        <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                        <input
                          type="text"
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="Dr. Jane Smith"
                          className="w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                        <input
                          type="email"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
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
                          placeholder="Min 8 characters"
                          className="w-full h-11 pl-10 pr-10 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                          required
                          minLength={8}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          placeholder="Repeat password"
                          className="w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="flex-1 h-11 bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] rounded-xl text-sm font-semibold hover:bg-[#F1F5F9] transition-colors font-ui"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="flex-1 h-11 bg-[#06B6D4] text-white rounded-xl text-sm font-semibold hover:bg-[#0891B2] transition-colors font-ui flex items-center justify-center gap-2"
                      >
                        Continue
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}

                {step === 3 && (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {role === 'doctor' && (
                      <>
                        <div>
                          <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Specialization</label>
                          <div className="relative">
                            <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                            <select
                              value={specialization}
                              onChange={e => setSpecialization(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui appearance-none"
                            >
                              <option value="">Select specialization</option>
                              <option value="Cardiology">Cardiology</option>
                              <option value="General Medicine">General Medicine</option>
                              <option value="Pediatrics">Pediatrics</option>
                              <option value="Neurology">Neurology</option>
                              <option value="Dermatology">Dermatology</option>
                              <option value="Orthopedics">Orthopedics</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-[#64748B] mb-1 block font-ui">Hospital / Clinic</label>
                          <div className="relative">
                            <Hospital className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                            <input
                              type="text"
                              value={hospital}
                              onChange={e => setHospital(e.target.value)}
                              placeholder="Metro General Hospital"
                              className="w-full h-11 pl-10 pr-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#06B6D4] font-ui"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {role === 'patient' && (
                      <div className="p-4 bg-[#F0F9FF] rounded-xl">
                        <p className="text-sm font-semibold text-[#06B6D4] mb-1 font-ui">Almost there!</p>
                        <p className="text-xs text-[#475569] font-ui">Your patient profile will be set up automatically. You can add more details after registration.</p>
                      </div>
                    )}

                    {error && (
                      <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs text-[#DC2626] font-ui">
                        {error}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="flex-1 h-11 bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] rounded-xl text-sm font-semibold hover:bg-[#F1F5F9] transition-colors font-ui"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 h-11 bg-gradient-to-r from-[#06B6D4] to-[#0F766E] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-[#06B6D4]/25 font-ui flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            Create Account
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                <div className="mt-6 text-center">
                  <p className="text-xs text-[#64748B] font-ui">
                    Already have an account?{' '}
                    <button
                      onClick={() => navigate('/login')}
                      className="text-[#06B6D4] font-semibold hover:underline"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
