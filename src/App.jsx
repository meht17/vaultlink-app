import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Unlock,
  Wifi,
  KeyRound,
  History,
  Cpu,
  Copy,
  Check,
  Trash2,
  ShieldCheck,
  Clock,
  Signal,
  Zap,
  AlertCircle,
  Terminal,
  RefreshCw,
  Delete,
  Package,
  LogOut,
  ArrowRight,
  Radio,
  QrCode,
  CheckCircle2,
  Shield,
  BatteryCharging,
  Sparkles,
  User,
  Mail,
  Eye,
  EyeOff
} from 'lucide-react';

// Helper to format timestamps nicely
import { registerUser, loginUser } from './database/authService';
const formatTime = (date) => {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
};

// Helper to format MM:SS countdown
const formatCountdown = (seconds) => {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

// Interactive Canvas Particle Background ("Gliding Fingers" in Graphite, Vermilion & Brass)
function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Ambient geometric hardware nodes
    const ambientCount = Math.min(44, Math.floor((width * height) / 28000));
    const ambientNodes = Array.from({ length: ambientCount }, () => {
      const palette = [
        '24, 22, 20',   // Ink-graphite #181614
        '224, 79, 38',  // Signal Vermilion #E04F26
        '184, 134, 45', // Brushed Brass #B8862D
      ];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.6 + 0.9,
        rgb: palette[Math.floor(Math.random() * palette.length)],
      };
    });

    // Trail particles spawned on mouse/touch glide
    const trailParticles = [];
    const pointer = { x: -1000, y: -1000, active: false };

    const spawnTrail = (x, y, count = 2) => {
      const colors = [
        '24, 22, 20',   // Ink-graphite
        '224, 79, 38',  // Signal Vermilion
        '184, 134, 45', // Brushed Brass
      ];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.3 + 0.3;
        trailParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 2.2 + 1.0,
          life: 1,
          decay: Math.random() * 0.028 + 0.018,
          rgb: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      if (trailParticles.length > 90) {
        trailParticles.splice(0, trailParticles.length - 90);
      }
    };

    const handleMouseMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      spawnTrail(e.clientX, e.clientY, 2);
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        const t = e.touches[0];
        pointer.x = t.clientX;
        pointer.y = t.clientY;
        pointer.active = true;
        spawnTrail(t.clientX, t.clientY, 3);
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('touchend', handlePointerLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Update & draw ambient nodes
      for (let i = 0; i < ambientNodes.length; i++) {
        const n = ambientNodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Subtle attraction toward gliding finger/cursor
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145 && dist > 1) {
            n.x += (dx / dist) * 0.4;
            n.y += (dy / dist) * 0.4;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(224, 79, 38, ${(1 - dist / 145) * 0.28})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Delicate geometric connection lines between nearby nodes
        for (let j = i + 1; j < ambientNodes.length; j++) {
          const m = ambientNodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(24, 22, 20, ${(1 - dist / 115) * 0.09})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.rgb}, 0.55)`;
        ctx.fill();
      }

      // Update & draw gliding finger trail particles
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const p = trailParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          trailParticles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${p.life * 0.65})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('touchend', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}

// Custom SVG Brand Mark: Architectural Shield + Parcel Box (Espresso, Vermilion, Brass, Pine)
function VaultLogo({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="40" height="40" rx="10" fill="#181614" />
      <path
        d="M24 10L12 15V23.5C12 30.8 17.1 36.8 24 38.5C30.9 36.8 36 30.8 36 23.5V15L24 10Z"
        fill="#24211E"
        stroke="#B8862D"
        strokeWidth="1.6"
      />
      <path
        d="M24 15.5L31.5 19.8V28.2L24 32.5L16.5 28.2V19.8L24 15.5Z"
        fill="#FAF8F4"
        stroke="#181614"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M16.5 19.8L24 24L31.5 19.8" stroke="#181614" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 24V32.5" stroke="#181614" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="2.6" fill="#E04F26" />
    </svg>
  );
}

// Nearby ESP32 Smart Lockers
const NEARBY_LOCKERS = [
  {
    id: 'Vault-A1',
    shortId: 'L1',
    name: 'Vault-A1 (Lobby Parcel Box)',
    location: 'Ground Floor • Main Lobby',
    signal: 'Excellent',
    rssi: -48,
    battery: '12V Mains • 100%',
    code: '4092',
    parcelInside: true,
    parcelLabel: 'Amazon Prime • Fragile',
  },
  {
    id: 'Vault-B2',
    shortId: 'L2',
    name: 'Vault-B2 (Porch Delivery Unit)',
    location: 'Exterior Porch • Gate 2',
    signal: 'Good',
    rssi: -64,
    battery: 'Li-Ion Backup • 92%',
    code: '7184',
    parcelInside: false,
    parcelLabel: 'Empty • Ready for Drop',
  },
];

export default function App() {
  // Process-wise step state: 1 = Sign In, 2 = Connect Locker, 3 = Unlock & OTP
  const [step, setStep] = useState(1);

  // Step 1: Auth state
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [userProfile, setUserProfile] = useState({ name: 'Mehtab', email: 'mehtab@vaultlink.in' });

  // Step 2: Pairing state
  const [pairTab, setPairTab] = useState('scan'); // 'scan' | 'code'
  const [isScanning, setIsScanning] = useState(true);
  const [pairingCodeInput, setPairingCodeInput] = useState('');
  const [pairError, setPairError] = useState('');
  const [pairingTarget, setPairingTarget] = useState(null);
  const [pairProgress, setPairProgress] = useState(0);
  const [pairStageText, setPairStageText] = useState('');
  const [connectedLocker, setConnectedLocker] = useState(null);

  // Step 3: Dashboard state
  const [controlTab, setControlTab] = useState('wifi'); // 'wifi' | 'otp'
  const [bottomTab, setBottomTab] = useState('logs'); // 'logs' | 'telemetry'

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [autoLockTimer, setAutoLockTimer] = useState(0);
  const [lastCommand, setLastCommand] = useState('IDLE');

  // OTP state
  const [activeOtp, setActiveOtp] = useState(null);
  const [otpDuration, setOtpDuration] = useState(5);
  const [otpNote, setOtpNote] = useState('');
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerifyStatus, setOtpVerifyStatus] = useState(null);

  // Activity Log
  const [logFilter, setLogFilter] = useState('ALL'); // 'ALL' | 'Wi-Fi' | 'OTP'
  const [logs, setLogs] = useState([
    {
      id: 'log-0',
      timestamp: new Date(Date.now() - 1000 * 60 * 32),
      method: 'OTP',
      status: 'Success',
      details: 'Courier deposited Amazon Prime parcel — Door sealed & armed',
    },
  ]);

  // ESP32 Serial Monitor
  const [serialLogs, setSerialLogs] = useState([
    `[${formatTime(new Date(Date.now() - 1000 * 60 * 3))}] [BOOT] ESP32-WROOM-32 initialized`,
    `[${formatTime(new Date(Date.now() - 1000 * 60 * 3))}] [SAFE] Reed switch ARMED | Solenoid LOW`,
  ]);
  const serialEndRef = useRef(null);

  const addActivityLog = (method, status, details) => {
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date(),
        method,
        status,
        details,
      },
      ...prev,
    ]);
  };

  const addSerialLog = (tag, message) => {
    setSerialLogs((prev) => [...prev.slice(-39), `[${formatTime(new Date())}] [${tag}] ${message}`]);
  };

  // Trigger brief radar scan animation whenever entering Step 2
  useEffect(() => {
    if (step === 2) {
      setIsScanning(true);
      const t = setTimeout(() => setIsScanning(false), 1800);
      return () => clearTimeout(t);
    }
  }, [step]);

  // Auto-scroll serial monitor
  useEffect(() => {
    if (step === 3 && bottomTab === 'telemetry' && serialEndRef.current) {
      serialEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [serialLogs, step, bottomTab]);

  // Auto-lock countdown (5s)
  useEffect(() => {
    if (!isUnlocked) return;
    if (autoLockTimer <= 0) {
      setIsUnlocked(false);
      setLastCommand('LOCK');
      addSerialLog('GPIO', 'Auto-lock elapsed -> Relay Pin 26 LOW (SEALED)');
      addSerialLog('FB', `Updated /lockers/${connectedLocker?.shortId || 'L1'}/status = "LOCKED"`);
      return;
    }
    const timer = setInterval(() => setAutoLockTimer((p) => p - 1), 1000);
    return () => clearInterval(timer);
  }, [isUnlocked, autoLockTimer, connectedLocker]);

  // OTP Expiry countdown
  useEffect(() => {
    if (!activeOtp || activeOtp.used || activeOtp.expired) {
      setOtpSecondsLeft(0);
      return;
    }
    const tick = () => {
      const rem = Math.ceil((activeOtp.expiryTimestamp - Date.now()) / 1000);
      if (rem <= 0) {
        setOtpSecondsLeft(0);
        setActiveOtp((prev) => (prev ? { ...prev, expired: true } : null));
        addActivityLog('OTP', 'Expired', `OTP ${activeOtp.code} expired unused`);
        addSerialLog('OTP', `Token ${activeOtp.code} expired & wiped`);
      } else {
        setOtpSecondsLeft(rem);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeOtp]);

const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setAuthError('Please enter your email and password.');
      return;
    }
    if (authMode === 'signup' && !fullName.trim()) {
      setAuthError('Please enter your full name to create an account.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    setAuthError('');
    setIsAuthenticating(true);

    try {
      let user;
      if (authMode === 'signup') {
        user = await registerUser(fullName.trim(), email.trim(), password);
      } else {
        user = await loginUser(email.trim(), password);
      }

      const displayName =
        user.displayName ||
        email.split('@')[0].replace(/^\w/, (c) => c.toUpperCase());

      setUserProfile({ name: displayName, email: user.email });
      addSerialLog('AUTH', `Firebase session verified for ${user.email}`);
      setStep(2);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setAuthError('An account with this email already exists. Switch to Sign In.');
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Invalid email or password.');
      } else if (code === 'auth/invalid-email') {
        setAuthError('Please enter a valid email address.');
      } else {
        setAuthError(err?.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };
  // STEP 2 HANDLERS
  const handleRescan = () => {
    setIsScanning(true);
    setPairError('');
    setTimeout(() => setIsScanning(false), 1600);
  };

  const startPairingSequence = (locker) => {
    setPairError('');
    setPairingTarget(locker);
    setPairProgress(18);
    setPairStageText('Handshaking with ESP32 beacon...');

    setTimeout(() => {
      setPairProgress(48);
      setPairStageText('Verifying AES-256 hardware key...');
    }, 650);

    setTimeout(() => {
      setPairProgress(82);
      setPairStageText('Syncing solenoid bolt & reed switches...');
    }, 1300);

    setTimeout(() => {
      setPairProgress(100);
      setPairStageText(`Paired with ${locker.id}`);
      setConnectedLocker(locker);
      addActivityLog('Wi-Fi', 'Success', `Paired securely with ${locker.name} (${locker.rssi} dBm)`);
      addSerialLog('WIFI', `TLS paired with ${locker.id} | RSSI: ${locker.rssi} dBm`);
      addSerialLog('FB', `Stream attached: /lockers/${locker.shortId}`);
    }, 1900);

    setTimeout(() => {
      setPairingTarget(null);
      setPairProgress(0);
      setStep(3);
    }, 2500);
  };

  const handlePairByCode = (e) => {
    e.preventDefault();
    const match = NEARBY_LOCKERS.find((l) => l.code === pairingCodeInput.trim());
    if (!match) {
      setPairError('Invalid 4-digit pairing code. Try 4092 (Vault-A1) or 7184 (Vault-B2).');
      return;
    }
    startPairingSequence(match);
  };

  // STEP 3 HANDLERS
  const executeUnlock = (method, detailText) => {
    setIsUnlocked(true);
    setAutoLockTimer(5);
    setLastCommand('UNLOCK');
    addActivityLog(method, 'Success', detailText);
    addSerialLog('FB', `Command: "UNLOCK" via ${method}`);
    addSerialLog('GPIO', 'Relay Pin 26 HIGH -> 12V Solenoid retracted (5s)');
  };

  const handleWifiUnlock = () => {
    if (isUnlocked || isUnlocking) return;
    setIsUnlocking(true);
    addSerialLog('WIFI', 'Receiving signed Wi-Fi unlock packet...');
    setTimeout(() => {
      setIsUnlocking(false);
      executeUnlock('Wi-Fi', `Instant remote unlock executed on ${connectedLocker?.id || 'Vault-A1'}`);
    }, 600);
  };

  const handleManualLock = () => {
    if (!isUnlocked) return;
    setIsUnlocked(false);
    setAutoLockTimer(0);
    setLastCommand('LOCK');
    addActivityLog('Wi-Fi', 'Success', 'Manual "Lock Now" override engaged');
    addSerialLog('GPIO', 'Manual lock override -> Relay Pin 26 LOW');
  };

  const handleGenerateOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryTimestamp = Date.now() + otpDuration * 60 * 1000;
    const noteText = otpNote.trim() || 'Delivery Drop / Pickup';
    setActiveOtp({
      code,
      expiryTimestamp,
      durationMin: otpDuration,
      note: noteText,
      used: false,
      expired: false,
    });
    setOtpSecondsLeft(otpDuration * 60);
    setOtpVerifyStatus(null);
    setCopiedOtp(false);
    addActivityLog('OTP', 'Success', `Generated OTP for "${noteText}" (${otpDuration}m TTL)`);
    addSerialLog('FB', `Synced OTP hash to /lockers/${connectedLocker?.shortId || 'L1'}/otp`);
  };

  const handleCopyOtp = async () => {
    if (!activeOtp) return;
    try {
      await navigator.clipboard.writeText(activeOtp.code);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 1800);
    } catch {
      // ignore if clipboard blocked
    }
  };

  const handleInvalidateOtp = () => {
    if (!activeOtp) return;
    const oldCode = activeOtp.code;
    setActiveOtp(null);
    setOtpSecondsLeft(0);
    addActivityLog('OTP', 'Expired', `OTP ${oldCode} invalidated by owner`);
    addSerialLog('OTP', `Revoked active OTP ${oldCode}`);
  };

  const handleVerifyOtp = (e) => {
    if (e) e.preventDefault();
    const entered = otpInput.trim();
    if (entered.length !== 6) {
      setOtpVerifyStatus({ type: 'error', message: 'Enter all 6 digits of your OTP.' });
      return;
    }
    if (!activeOtp || activeOtp.used || activeOtp.expired) {
      setOtpVerifyStatus({
        type: 'error',
        message: 'No active OTP available. Generate a fresh one first.',
      });
      addActivityLog('OTP', 'Failed', `Rejected inactive OTP (${entered})`);
      return;
    }
    if (entered !== activeOtp.code) {
      setOtpVerifyStatus({ type: 'error', message: 'Incorrect OTP code. Please verify and retry.' });
      addActivityLog('OTP', 'Failed', `Mismatch for OTP input (${entered})`);
      addSerialLog('OTP', `Hash mismatch for ${entered}`);
      return;
    }
    setActiveOtp((prev) => (prev ? { ...prev, used: true } : null));
    setOtpInput('');
    setOtpVerifyStatus({
      type: 'success',
      message: 'Verified. Solenoid bolt retracted for 5 seconds.',
    });
    executeUnlock('OTP', `Unlocked via OTP (${activeOtp.note}) — Token consumed`);
  };

  const handleLogout = () => {
    setIsUnlocked(false);
    setAutoLockTimer(0);
    setConnectedLocker(null);
    setStep(1);
  };

  const filteredLogs = logs.filter((l) => (logFilter === 'ALL' ? true : l.method === logFilter));

  const firebaseJson = {
    lockers: {
      [connectedLocker?.shortId || 'L1']: {
        id: connectedLocker?.id || 'Vault-A1',
        status: isUnlocked ? 'UNLOCKED' : 'LOCKED',
        tamperGuard: 'ARMED',
        command: lastCommand,
        autoLockSecondsRemaining: isUnlocked ? autoLockTimer : 0,
        rssi: connectedLocker?.rssi || -48,
        parcelDetected: connectedLocker?.parcelInside ?? true,
        otp: activeOtp
          ? {
              code: activeOtp.used || activeOtp.expired ? null : activeOtp.code,
              note: activeOtp.note,
              status: activeOtp.used ? 'USED' : activeOtp.expired ? 'EXPIRED' : 'ACTIVE',
              ttlSeconds: activeOtp.used || activeOtp.expired ? 0 : otpSecondsLeft,
            }
          : null,
        updatedAt: new Date().toISOString(),
      },
    },
  };

  return (
    <div
      className="relative min-h-screen bg-[#F2EFE9] text-[#181614] font-sans antialiased overflow-x-hidden selection:bg-[#E04F26]/20 selection:text-[#181614]"
      style={{
        backgroundImage: 'radial-gradient(#C8C0B2 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Interactive Gliding Fingers Particle Canvas */}
      <ParticleBackground />

      {/* Top Tactile Progress Stepper Navigation */}
      <header className="relative z-20 border-b border-[#D6CFC2] bg-[#FAF8F4]/90 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <VaultLogo className="w-9 h-9 shrink-0 shadow-sm" />
            <div>
              <span className="text-base font-extrabold tracking-tight text-[#181614] flex items-center gap-2">
                VAULTLINK
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#E04F26] text-[#FAF8F4] tracking-wider">
                  MK-II
                </span>
              </span>
              <p className="text-[11px] font-mono text-[#6B6359] leading-none mt-0.5 uppercase tracking-wide">
                Architectural Parcel Unit
              </p>
            </div>
          </div>

          {/* 3-Step Progress Stepper */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-0.5 sm:pb-0">
            {[
              { num: 1, label: 'Sign In' },
              { num: 2, label: 'Connect Locker' },
              { num: 3, label: 'Unlock & OTP' },
            ].map((s, idx) => {
              const isCompleted = step > s.num;
              const isCurrent = step === s.num;
              const canClick = s.num < step;
              return (
                <React.Fragment key={s.num}>
                  <button
                    type="button"
                    disabled={!canClick}
                    onClick={() => canClick && setStep(s.num)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold border transition-all whitespace-nowrap ${
                      isCurrent
                        ? 'bg-[#181614] border-[#181614] text-[#FAF8F4] shadow-[2px_2px_0px_#E04F26]'
                        : isCompleted
                        ? 'bg-[#1E5245] border-[#1E5245] text-[#FAF8F4] hover:opacity-90 cursor-pointer'
                        : 'bg-[#F2EFE9] border-[#D6CFC2] text-[#8C8377] cursor-default'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-sm text-[10px] flex items-center justify-center font-mono font-bold ${
                        isCurrent
                          ? 'bg-[#E04F26] text-[#FAF8F4]'
                          : isCompleted
                          ? 'bg-[#FAF8F4] text-[#1E5245]'
                          : 'bg-[#D6CFC2] text-[#6B6359]'
                      }`}
                    >
                      {isCompleted ? '✓' : s.num}
                    </span>
                    {s.num}. {s.label}
                  </button>
                  {idx < 2 && (
                    <div
                      className={`w-3 sm:w-5 h-[2px] ${
                        step > s.num ? 'bg-[#1E5245]' : 'bg-[#D6CFC2]'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* User Actions (Step 2 & 3) */}
          {step > 1 && (
            <div className="hidden md:flex items-center gap-2.5">
              <span className="text-xs font-mono text-[#6B6359]">
                ID: <span className="text-[#181614] font-bold">{userProfile.name}</span>
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#181614] bg-[#F2EFE9] hover:bg-[#E7E1D6] border border-[#D6CFC2] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Exit
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* ======================== STEP 1: LOGIN PAGE ======================== */}
        {step === 1 && (
          <div className="max-w-md mx-auto">
            <div className="rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] shadow-[0_4px_20px_-4px_rgba(24,22,20,0.08)] overflow-hidden">
              {/* Top Vermilion Parcel Tape Accent Strip */}
              <div className="h-2 w-full bg-[#E04F26]" />

              <div className="p-6 sm:p-8">
                <div className="flex flex-col items-center text-center mb-6">
                  <VaultLogo className="w-14 h-14 mb-3 shadow-md" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#B8862D] mb-1">
                    Secure Drop Authorization
                  </span>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#181614]">
                    Smart Parcel Vault
                  </h1>
                  <p className="text-sm text-[#6B6359] mt-1">
                    Zero-contact Wi-Fi &amp; OTP Locker Access
                  </p>
                </div>

                {/* Auth Mode Toggle */}
                <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F2EFE9] border border-[#D6CFC2] mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setAuthError('');
                    }}
                    className={`py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                      authMode === 'signin'
                        ? 'bg-[#181614] text-[#FAF8F4] shadow-sm'
                        : 'text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError('');
                    }}
                    className={`py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                      authMode === 'signup'
                        ? 'bg-[#181614] text-[#FAF8F4] shadow-sm'
                        : 'text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#6B6359] mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#8C8377] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Mehtab Khan"
                          className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-[#F2EFE9] border border-[#D6CFC2] text-[#181614] placeholder-[#8C8377] focus:outline-none focus:border-[#181614] focus:bg-[#FAF8F4]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#6B6359] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8C8377] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@vaultlink.in"
                        className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-[#F2EFE9] border border-[#D6CFC2] text-[#181614] placeholder-[#8C8377] focus:outline-none focus:border-[#181614] focus:bg-[#FAF8F4]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#6B6359] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8C8377] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg bg-[#F2EFE9] border border-[#D6CFC2] text-[#181614] placeholder-[#8C8377] focus:outline-none focus:border-[#181614] focus:bg-[#FAF8F4]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C8377] hover:text-[#181614]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {authError && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#E04F26]/10 border border-[#E04F26]/40 text-xs font-medium text-[#A63112]">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isAuthenticating}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-lg text-sm font-bold uppercase tracking-wider bg-[#E04F26] hover:bg-[#C9411C] active:translate-y-[1px] text-[#FAF8F4] shadow-[0_3px_0_#9E3112] transition-all disabled:opacity-70"
                  >
                    {isAuthenticating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Verifying Key...
                      </>
                    ) : (
                      <>
                        {authMode === 'signin' ? 'Sign In & Pair Locker' : 'Create Account & Continue'}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Parcel Safety Badges */}
                <div className="mt-6 pt-5 border-t border-[#D6CFC2] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-mono text-[#6B6359]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1E5245]" />
                    AES-256
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-[#E04F26]" />
                    TAMPER ARMED
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Package className="w-3.5 h-3.5 text-[#B8862D]" />
                    24/7 GUARD
                  </span>
                </div>
              </div>
            </div>
            <p className="text-center text-[11px] font-mono text-[#6B6359] mt-4">
              Glide your cursor or finger across the limestone grid to interact.
            </p>
          </div>
        )}

        {/* ======================== STEP 2: CONNECT LOCKER TO APP ======================== */}
        {step === 2 && (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-6">
              <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#E04F26] mb-1">
                Step 02 • Hardware Handshake
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#181614]">
                Connect Locker to App
              </h2>
              <p className="text-sm text-[#6B6359] mt-1">
                Pair your nearby ESP32 steel parcel unit over Wi-Fi or enter its 4-digit pairing code.
              </p>
            </div>

            {pairingTarget ? (
              <div className="rounded-xl bg-[#181614] text-[#FAF8F4] border border-[#181614] p-8 text-center shadow-[0_8px_30px_-6px_rgba(24,22,20,0.28)]">
                <div className="w-16 h-16 mx-auto rounded-xl bg-[#24211E] border border-[#B8862D]/50 flex items-center justify-center mb-4">
                  {pairProgress === 100 ? (
                    <CheckCircle2 className="w-8 h-8 text-[#4EA890]" />
                  ) : (
                    <RefreshCw className="w-8 h-8 text-[#E04F26] animate-spin" />
                  )}
                </div>
                <h3 className="text-lg font-bold tracking-tight">
                  {pairProgress === 100 ? 'Hardware Paired Successfully' : `Linking to ${pairingTarget.id}`}
                </h3>
                <p className="text-xs font-mono text-[#B8862D] mt-1.5 uppercase tracking-wider">
                  {pairStageText}
                </p>
                <div className="max-w-md mx-auto mt-6 h-2.5 rounded-sm bg-[#2C2824] overflow-hidden border border-[#3E3933]">
                  <div
                    className={`h-full transition-all duration-500 ease-out ${
                      pairProgress === 100 ? 'bg-[#1E5245]' : 'bg-[#E04F26]'
                    }`}
                    style={{ width: `${pairProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] shadow-[0_4px_20px_-4px_rgba(24,22,20,0.08)] overflow-hidden">
                {/* Tabs */}
                <div className="flex border-b border-[#D6CFC2] bg-[#F2EFE9]">
                  <button
                    onClick={() => setPairTab('scan')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      pairTab === 'scan'
                        ? 'border-[#E04F26] text-[#181614] bg-[#FAF8F4]'
                        : 'border-transparent text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    <Radio className="w-4 h-4 text-[#E04F26]" />
                    Nearby Wi-Fi Scan
                  </button>
                  <button
                    onClick={() => setPairTab('code')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      pairTab === 'code'
                        ? 'border-[#E04F26] text-[#181614] bg-[#FAF8F4]'
                        : 'border-transparent text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-[#B8862D]" />
                    Pair via Code / QR
                  </button>
                </div>

                <div className="p-6 sm:p-8">
                  {pairTab === 'scan' ? (
                    <div className="space-y-6">
                      {/* Signal Vermilion Pulsing Radar Header */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-lg bg-[#F2EFE9] border border-[#D6CFC2]">
                        <div className="flex items-center gap-4">
                          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                            {isScanning && (
                              <>
                                <span className="absolute inset-0 rounded-full border-2 border-[#E04F26]/60 animate-ping" />
                                <span className="absolute inset-1.5 rounded-full border border-[#B8862D]/60 animate-pulse" />
                              </>
                            )}
                            <div className="w-9 h-9 rounded-full bg-[#E04F26] text-[#FAF8F4] flex items-center justify-center shadow-sm">
                              <Wifi className="w-4 h-4" />
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#181614]">
                              {isScanning
                                ? 'Scanning for ESP32 Parcel Units...'
                                : `${NEARBY_LOCKERS.length} Smart Lockers Discovered`}
                            </div>
                            <div className="text-xs font-mono text-[#6B6359]">
                              2.4GHz LOCAL MESH • AUTO-DISCOVERY
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={handleRescan}
                          disabled={isScanning}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold uppercase tracking-wider bg-[#181614] hover:bg-[#2C2824] text-[#FAF8F4] transition-colors disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                          Scan Again
                        </button>
                      </div>

                      {/* Discovered Lockers List */}
                      <div className="space-y-3">
                        {NEARBY_LOCKERS.map((locker) => (
                          <div
                            key={locker.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-[#FAF8F4] hover:bg-[#F2EFE9]/70 border border-[#D6CFC2] transition-all"
                          >
                            <div className="flex items-start gap-3.5">
                              <div className="p-2.5 rounded-lg bg-[#181614] text-[#FAF8F4] shrink-0">
                                <Package className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="text-sm font-bold text-[#181614] flex flex-wrap items-center gap-2">
                                  {locker.name}
                                  {locker.parcelInside && (
                                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#B8862D]/15 text-[#7A5615] border border-[#B8862D]/40 uppercase">
                                      Parcel Inside
                                    </span>
                                  )}
                                </h3>
                                <p className="text-xs text-[#6B6359] mt-0.5">{locker.location}</p>
                                <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-mono">
                                  <span className="inline-flex items-center gap-1 text-[#1E5245] font-semibold">
                                    <Signal className="w-3 h-3" />
                                    {locker.signal} ({locker.rssi} dBm)
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#6B6359]">
                                    <BatteryCharging className="w-3 h-3 text-[#B8862D]" />
                                    {locker.battery}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => startPairingSequence(locker)}
                              className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-[#E04F26] hover:bg-[#C9411C] text-[#FAF8F4] shadow-[0_2px_0_#9E3112] transition-all shrink-0"
                            >
                              Connect Unit
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handlePairByCode} className="max-w-sm mx-auto text-center space-y-5">
                      <div className="w-24 h-24 mx-auto rounded-xl bg-[#F2EFE9] border-2 border-dashed border-[#B8862D] flex flex-col items-center justify-center">
                        <QrCode className="w-10 h-10 text-[#181614] mb-1" />
                        <span className="text-[10px] font-mono text-[#6B6359] uppercase">PIN / QR</span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#6B6359] mb-2">
                          Enter 4-Digit Locker Pairing Code
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={pairingCodeInput}
                          onChange={(e) => {
                            setPairingCodeInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                            setPairError('');
                          }}
                          placeholder="4092"
                          className="w-full py-3 text-center text-2xl font-mono font-bold tracking-[0.4em] rounded-lg bg-[#F2EFE9] border border-[#D6CFC2] text-[#181614] focus:outline-none focus:border-[#181614]"
                        />
                        <p className="text-[11px] font-mono text-[#6B6359] mt-2">
                          Demo codes: <span className="font-bold text-[#E04F26]">4092</span> (Vault-A1) •{' '}
                          <span className="font-bold text-[#E04F26]">7184</span> (Vault-B2)
                        </p>
                      </div>

                      {pairError && (
                        <div className="p-2.5 rounded-lg bg-[#E04F26]/10 border border-[#E04F26]/40 text-xs font-medium text-[#A63112]">
                          {pairError}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full py-3 rounded-lg text-sm font-bold uppercase tracking-wider bg-[#E04F26] hover:bg-[#C9411C] text-[#FAF8F4] shadow-[0_3px_0_#9E3112] transition-all"
                      >
                        Pair &amp; Connect
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================== STEP 3: WI-FI & OTP DASHBOARD ======================== */}
        {step === 3 && (
          <div className="space-y-6">
            {/* Connected Locker Status Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] shadow-[0_4px_20px_-4px_rgba(24,22,20,0.08)]">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#1E5245] text-[11px] font-mono font-bold text-[#FAF8F4] uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#B8862D] animate-pulse" />
                  Online: {connectedLocker?.id || 'Vault-A1'}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#181614]">
                  <Signal className="w-3.5 h-3.5 text-[#1E5245]" />
                  {connectedLocker?.rssi || -48} dBm
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#6B6359]">
                  <Zap className="w-3.5 h-3.5 text-[#B8862D]" />
                  {connectedLocker?.battery || '12V Mains'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#1E5245] px-2.5 py-1 rounded bg-[#1E5245]/10 border border-[#1E5245]/25">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  ARMED
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsUnlocked(false);
                    setStep(2);
                  }}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#F2EFE9] hover:bg-[#E7E1D6] border border-[#D6CFC2] text-[#181614] transition-colors"
                >
                  Switch Locker
                </button>
                <button
                  onClick={handleLogout}
                  className="md:hidden px-3 py-1.5 rounded-md text-xs font-semibold bg-[#181614] text-[#FAF8F4]"
                >
                  Exit
                </button>
              </div>
            </div>

            {/* Hero Grid: Architectural Steel Locker Unit + Wi-Fi/OTP Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Matte Espresso Steel Locker Visualizer */}
              <div className="lg:col-span-5 rounded-xl bg-[#181614] text-[#FAF8F4] border border-[#181614] shadow-[0_8px_30px_-6px_rgba(24,22,20,0.28)] p-6 flex flex-col items-center justify-between text-center">
                <div className="w-full flex items-center justify-between mb-5">
                  <span className="text-[11px] font-mono text-[#A89F91] tracking-wider">
                    STEEL UNIT // {connectedLocker?.shortId || 'L1'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold tracking-wider uppercase border ${
                      isUnlocked
                        ? 'bg-[#1E5245] text-[#FAF8F4] border-[#4EA890]/50'
                        : 'bg-[#E04F26]/20 text-[#FF8C69] border-[#E04F26]/50'
                    }`}
                  >
                    {isUnlocked ? `UNLOCKED • ${autoLockTimer}S` : 'BOLT LOCKED'}
                  </span>
                </div>

                {/* Custom SVG Powder-Coated Steel Locker Door */}
                <div className="relative w-60 h-60 flex items-center justify-center">
                  <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-xl">
                    {/* Outer Steel Cabinet Frame */}
                    <rect
                      x="12"
                      y="10"
                      width="216"
                      height="220"
                      rx="14"
                      fill="#24211E"
                      stroke="#3E3933"
                      strokeWidth="3"
                    />
                    {/* Recessed Door Panel */}
                    <rect
                      x="26"
                      y="24"
                      width="188"
                      height="192"
                      rx="8"
                      fill="#181614"
                      stroke={isUnlocked ? '#1E5245' : '#4A433B'}
                      strokeWidth="2.5"
                    />
                    {/* Ventilation Louvers */}
                    <rect x="44" y="40" width="54" height="4" rx="2" fill="#322E2A" />
                    <rect x="44" y="49" width="54" height="4" rx="2" fill="#322E2A" />
                    <rect x="44" y="58" width="54" height="4" rx="2" fill="#322E2A" />

                    {/* Status LED Indicator */}
                    <circle
                      cx="186"
                      cy="48"
                      r="6"
                      fill={isUnlocked ? '#1E5245' : '#E04F26'}
                    />
                    <circle
                      cx="186"
                      cy="48"
                      r="10"
                      fill="none"
                      stroke={isUnlocked ? '#4EA890' : '#E04F26'}
                      strokeWidth="1.5"
                      opacity="0.5"
                    />

                    {/* Parcel Window Preview */}
                    <rect
                      x="58"
                      y="78"
                      width="124"
                      height="84"
                      rx="6"
                      fill="#24211E"
                      stroke="#3E3933"
                      strokeWidth="1.5"
                    />
                    {/* Stylized Cardboard Parcel Box */}
                    <rect x="88" y="96" width="64" height="48" rx="3" fill="#B8862D" />
                    <rect x="115" y="96" width="10" height="48" fill="#E04F26" opacity="0.85" />
                    <rect x="94" y="128" width="16" height="8" rx="1" fill="#FAF8F4" opacity="0.9" />

                    {/* Brushed Brass Vertical Handle */}
                    <rect
                      x="40"
                      y="100"
                      width="8"
                      height="44"
                      rx="4"
                      fill="#B8862D"
                    />

                    {/* Animated Solenoid Bolt Latch (Vermilion Locked -> Pine Unlocked) */}
                    <g
                      style={{
                        transform: isUnlocked ? 'translateX(-28px)' : 'translateX(0px)',
                        transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <rect
                        x="170"
                        y="182"
                        width="48"
                        height="16"
                        rx="3"
                        fill={isUnlocked ? '#1E5245' : '#E04F26'}
                      />
                      <circle cx="180" cy="190" r="2.5" fill="#FAF8F4" />
                    </g>

                    {/* Latch Strike Plate */}
                    <rect x="206" y="176" width="8" height="28" rx="2" fill="#B8862D" opacity="0.8" />
                  </svg>
                </div>

                {/* Live Countdown / Status Footer */}
                <div className="w-full mt-4">
                  <div className="text-xs font-mono text-[#D6CFC2] mb-2">
                    {connectedLocker?.parcelLabel || 'Amazon Prime • Fragile'}
                  </div>
                  {isUnlocked ? (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-mono text-[#4EA890]">
                        <span>AUTO-LOCK ENGAGING</span>
                        <span>{autoLockTimer}s</span>
                      </div>
                      <div className="w-full h-2 bg-[#2C2824] rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-[#1E5245] transition-all duration-1000 linear"
                          style={{ width: `${(autoLockTimer / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] font-mono text-[#8C8377]">
                      12V Solenoid bolt sealed. Release via Wi-Fi or 6-digit OTP.
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Wi-Fi & OTP Tactile Control Panel */}
              <div className="lg:col-span-7 rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] shadow-[0_4px_20px_-4px_rgba(24,22,20,0.08)] overflow-hidden flex flex-col">
                <div className="grid grid-cols-2 border-b border-[#D6CFC2] bg-[#F2EFE9]">
                  <button
                    onClick={() => setControlTab('wifi')}
                    className={`flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      controlTab === 'wifi'
                        ? 'border-[#E04F26] text-[#181614] bg-[#FAF8F4]'
                        : 'border-transparent text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    <Wifi className="w-4 h-4 text-[#E04F26]" />
                    Wi-Fi Direct Unlock
                  </button>
                  <button
                    onClick={() => setControlTab('otp')}
                    className={`flex items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      controlTab === 'otp'
                        ? 'border-[#B8862D] text-[#181614] bg-[#FAF8F4]'
                        : 'border-transparent text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    <KeyRound className="w-4 h-4 text-[#B8862D]" />
                    OTP Access &amp; Keypad
                  </button>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-center">
                  {controlTab === 'wifi' ? (
                    <div className="text-center space-y-6 py-4">
                      <div className="max-w-sm mx-auto">
                        <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#6B6359] mb-1">
                          Instant Remote Release
                        </span>
                        <h3 className="text-xl font-extrabold text-[#181614]">
                          Solenoid Latch Control
                        </h3>
                        <p className="text-xs text-[#6B6359] mt-1.5">
                          Sends a signed Wi-Fi command to the ESP32 relay, retracting the 12V steel bolt for 5 seconds.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                        <button
                          onClick={handleWifiUnlock}
                          disabled={isUnlocked || isUnlocking}
                          className={`w-full sm:flex-1 flex items-center justify-center gap-2.5 py-4 px-6 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                            isUnlocked
                              ? 'bg-[#1E5245] text-[#FAF8F4] shadow-[0_3px_0_#13362D] cursor-default'
                              : 'bg-[#E04F26] hover:bg-[#C9411C] active:translate-y-[1px] text-[#FAF8F4] shadow-[0_3px_0_#9E3112]'
                          }`}
                        >
                          {isUnlocking ? (
                            <>
                              <RefreshCw className="w-5 h-5 animate-spin" />
                              Transmitting...
                            </>
                          ) : isUnlocked ? (
                            <>
                              <Check className="w-5 h-5" />
                              Unlocked ({autoLockTimer}s)
                            </>
                          ) : (
                            <>
                              <Unlock className="w-5 h-5" />
                              Unlock via Wi-Fi
                            </>
                          )}
                        </button>

                        {isUnlocked && (
                          <button
                            onClick={handleManualLock}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 py-4 px-5 rounded-lg text-sm font-bold uppercase tracking-wider bg-[#181614] hover:bg-[#2C2824] text-[#FAF8F4] transition-colors"
                          >
                            <Lock className="w-4 h-4" />
                            Lock Now
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Generate OTP */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#181614]">
                          Generate 6-Digit OTP
                        </h3>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[1, 5, 10].map((min) => (
                            <button
                              key={min}
                              type="button"
                              onClick={() => setOtpDuration(min)}
                              className={`py-1.5 rounded-md text-xs font-mono font-bold border transition-colors ${
                                otpDuration === min
                                  ? 'bg-[#181614] border-[#181614] text-[#FAF8F4]'
                                  : 'bg-[#F2EFE9] border-[#D6CFC2] text-[#6B6359] hover:text-[#181614]'
                              }`}
                            >
                              {min}m
                            </button>
                          ))}
                        </div>

                        <input
                          type="text"
                          value={otpNote}
                          onChange={(e) => setOtpNote(e.target.value)}
                          placeholder="Courier note (e.g. Amazon / Swiggy)"
                          className="w-full px-3 py-2 text-xs rounded-md bg-[#F2EFE9] border border-[#D6CFC2] text-[#181614] placeholder-[#8C8377] focus:outline-none focus:border-[#181614]"
                        />

                        <button
                          type="button"
                          onClick={handleGenerateOtp}
                          className="w-full py-2.5 rounded-md bg-[#B8862D] hover:bg-[#9F7222] text-[#FAF8F4] text-xs font-bold uppercase tracking-wider shadow-[0_2px_0_#7A5615] transition-colors"
                        >
                          Generate One-Time OTP
                        </button>

                        {activeOtp && (
                          <div className="p-3 rounded-lg bg-[#181614] text-[#FAF8F4] border border-[#181614] text-center">
                            <div
                              className={`text-2xl font-mono font-bold tracking-[0.25em] ${
                                activeOtp.used || activeOtp.expired
                                  ? 'text-[#6B6359] line-through'
                                  : 'text-[#E3B353]'
                              }`}
                            >
                              {activeOtp.code}
                            </div>
                            <div className="text-[10px] font-mono text-[#A89F91] mt-1 flex items-center justify-center gap-1 uppercase">
                              <Clock className="w-3 h-3" />
                              {activeOtp.used
                                ? 'CONSUMED'
                                : activeOtp.expired
                                ? 'EXPIRED'
                                : `TTL ${formatCountdown(otpSecondsLeft)}`}
                            </div>
                            <div className="grid grid-cols-2 gap-2 mt-2.5">
                              <button
                                onClick={handleCopyOtp}
                                disabled={activeOtp.used || activeOtp.expired}
                                className="flex items-center justify-center gap-1 py-1.5 rounded text-[11px] font-mono bg-[#2C2824] hover:bg-[#3E3933] border border-[#4A433B] disabled:opacity-40"
                              >
                                {copiedOtp ? <Check className="w-3 h-3 text-[#4EA890]" /> : <Copy className="w-3 h-3" />}
                                {copiedOtp ? 'COPIED' : 'COPY'}
                              </button>
                              <button
                                onClick={handleInvalidateOtp}
                                disabled={activeOtp.used || activeOtp.expired}
                                className="flex items-center justify-center gap-1 py-1.5 rounded text-[11px] font-mono bg-[#E04F26]/20 hover:bg-[#E04F26]/30 text-[#FF8C69] border border-[#E04F26]/40 disabled:opacity-40"
                              >
                                <Trash2 className="w-3 h-3" />
                                REVOKE
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Verify OTP Tactile Numeric Keypad */}
                      <form onSubmit={handleVerifyOtp} className="space-y-2.5">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#181614]">
                          Enter OTP to Unlock
                        </h3>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => {
                            setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                            setOtpVerifyStatus(null);
                          }}
                          placeholder="••••••"
                          className="w-full py-2 text-center text-lg font-mono font-bold tracking-[0.3em] rounded-md bg-[#F2EFE9] border border-[#D6CFC2] text-[#181614] focus:outline-none focus:border-[#1E5245]"
                        />

                        {otpVerifyStatus && (
                          <div
                            className={`text-[11px] font-medium px-2.5 py-1.5 rounded-md border ${
                              otpVerifyStatus.type === 'success'
                                ? 'bg-[#1E5245]/10 border-[#1E5245]/30 text-[#1E5245]'
                                : 'bg-[#E04F26]/10 border-[#E04F26]/40 text-[#A63112]'
                            }`}
                          >
                            {otpVerifyStatus.message}
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-1.5">
                          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => otpInput.length < 6 && setOtpInput((p) => p + d)}
                              className="py-2 rounded-md bg-[#F2EFE9] hover:bg-[#E7E1D6] active:translate-y-[1px] border border-[#D6CFC2] text-sm font-mono font-bold text-[#181614] shadow-[0_2px_0_#D6CFC2]"
                            >
                              {d}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setOtpInput('')}
                            className="py-2 rounded-md bg-[#F2EFE9] hover:bg-[#E7E1D6] border border-[#D6CFC2] text-[11px] font-mono font-bold text-[#6B6359]"
                          >
                            CLR
                          </button>
                          <button
                            type="button"
                            onClick={() => otpInput.length < 6 && setOtpInput((p) => p + '0')}
                            className="py-2 rounded-md bg-[#F2EFE9] hover:bg-[#E7E1D6] active:translate-y-[1px] border border-[#D6CFC2] text-sm font-mono font-bold text-[#181614] shadow-[0_2px_0_#D6CFC2]"
                          >
                            0
                          </button>
                          <button
                            type="button"
                            onClick={() => setOtpInput((p) => p.slice(0, -1))}
                            className="py-2 rounded-md bg-[#F2EFE9] hover:bg-[#E7E1D6] border border-[#D6CFC2] flex items-center justify-center text-[#181614]"
                          >
                            <Delete className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-md bg-[#1E5245] hover:bg-[#174136] text-[#FAF8F4] text-xs font-bold uppercase tracking-wider shadow-[0_2px_0_#0F2B24] transition-colors"
                        >
                          Verify &amp; Unlock
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Section: Filterable Activity Log & Matte Espresso Hardware Simulator */}
            <div className="rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] shadow-[0_4px_20px_-4px_rgba(24,22,20,0.08)] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 border-b border-[#D6CFC2] bg-[#F2EFE9]">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setBottomTab('logs')}
                    className={`flex items-center gap-2 px-3 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      bottomTab === 'logs'
                        ? 'border-[#E04F26] text-[#181614]'
                        : 'border-transparent text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    <History className="w-4 h-4 text-[#E04F26]" />
                    Activity Log
                  </button>
                  <button
                    onClick={() => setBottomTab('telemetry')}
                    className={`flex items-center gap-2 px-3 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
                      bottomTab === 'telemetry'
                        ? 'border-[#1E5245] text-[#181614]'
                        : 'border-transparent text-[#6B6359] hover:text-[#181614]'
                    }`}
                  >
                    <Cpu className="w-4 h-4 text-[#1E5245]" />
                    Hardware Simulator
                  </button>
                </div>

                {bottomTab === 'logs' && (
                  <div className="flex items-center gap-1 py-2">
                    {['ALL', 'Wi-Fi', 'OTP'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setLogFilter(f)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold border transition-colors ${
                          logFilter === f
                            ? 'bg-[#181614] border-[#181614] text-[#FAF8F4]'
                            : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#6B6359] hover:text-[#181614]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {bottomTab === 'logs' ? (
                <div className="overflow-x-auto max-h-64 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#F2EFE9]/60 text-[10px] font-mono uppercase tracking-wider text-[#6B6359] sticky top-0">
                      <tr>
                        <th className="py-2.5 px-4 font-bold">Time</th>
                        <th className="py-2.5 px-4 font-bold">Method</th>
                        <th className="py-2.5 px-4 font-bold">Status</th>
                        <th className="py-2.5 px-4 font-bold">Event &amp; Safety Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7E1D6] text-xs">
                      {filteredLogs.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center font-mono text-[#8C8377]">
                            No logs match this filter.
                          </td>
                        </tr>
                      ) : (
                        filteredLogs.map((l) => (
                          <tr key={l.id} className="hover:bg-[#F2EFE9]/50">
                            <td className="py-2.5 px-4 font-mono text-[#6B6359] whitespace-nowrap">
                              {formatTime(l.timestamp)}
                            </td>
                            <td className="py-2.5 px-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase ${
                                  l.method === 'Wi-Fi'
                                    ? 'bg-[#E04F26]/10 text-[#A63112] border-[#E04F26]/30'
                                    : 'bg-[#B8862D]/15 text-[#7A5615] border-[#B8862D]/40'
                                }`}
                              >
                                {l.method}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase ${
                                  l.status === 'Success'
                                    ? 'bg-[#1E5245]/10 text-[#1E5245] border-[#1E5245]/30'
                                    : l.status === 'Failed'
                                    ? 'bg-[#E04F26]/15 text-[#A63112] border-[#E04F26]/40'
                                    : 'bg-[#E7E1D6] text-[#6B6359] border-[#D6CFC2]'
                                }`}
                              >
                                {l.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-[#181614] font-medium">{l.details}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-[#181614] text-[#FAF8F4] grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#2C2824]">
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#A89F91] mb-2">
                      <span>Firebase RTDB — /lockers/{connectedLocker?.shortId || 'L1'}</span>
                      <span className="text-[#4EA890] font-bold">● LIVE JSON</span>
                    </div>
                    <pre className="p-3 rounded-lg bg-[#0F0E0D] border border-[#2C2824] text-[11px] font-mono text-[#E3B353] overflow-x-auto max-h-52">
                      {JSON.stringify(firebaseJson, null, 2)}
                    </pre>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#A89F91] mb-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-[#E04F26]" />
                        ESP32 Serial Monitor (115200 baud)
                      </span>
                      <button
                        onClick={() => setSerialLogs([])}
                        className="text-[#A89F91] hover:text-[#FAF8F4]"
                      >
                        CLEAR
                      </button>
                    </div>
                    <div className="p-3 rounded-lg bg-[#0F0E0D] border border-[#2C2824] text-[11px] font-mono text-[#D6CFC2] h-52 overflow-y-auto space-y-1">
                      {serialLogs.map((line, i) => (
                        <div key={i} className="break-all">
                          {line}
                        </div>
                      ))}
                      <div ref={serialEndRef} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}