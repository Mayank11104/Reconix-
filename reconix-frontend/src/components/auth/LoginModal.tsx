import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Shield, User } from 'lucide-react';
import { GitMerge } from 'lucide-react';
import { loginUser } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';

// ─── Design Tokens ─────────────────────────────────────────────────────────
const C = {
  bg: '#E9E9E9',
  dark: '#0A0A0A',
  body: '#444444',
  muted: '#666666',
  faint: '#999999',
  white: '#ffffff',
  indigo: '#5C47F5',
  indigoDark: '#4835D4',
  orange: '#F25C2B',
  green: '#2D9E6B',
  border: 'rgba(0,0,0,0.09)',
  inputBg: '#F5F5F5',
} as const;

// ─── Props ──────────────────────────────────────────────────────────────────
interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignup: () => void;
}

// ─── Login Mode ──────────────────────────────────────────────────────────────
type LoginMode = 'tenant' | 'admin';

// ─── Input Field Component ──────────────────────────────────────────────────
const InputField = ({
  label,
  type,
  value,
  onChange,
  placeholder,
  icon,
  rightElement,
  error,
  disabled,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  icon: React.ReactNode;
  rightElement?: React.ReactNode;
  error?: string;
  disabled?: boolean;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold" style={{ color: C.body }}>
      {label}
    </label>

    <div className="relative">
      <div
        className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: C.faint }}
      >
        {icon}
      </div>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl py-3 pl-10 pr-10 text-sm outline-none transition-all duration-200"
        style={{
          backgroundColor: C.inputBg,
          border: error ? `1.5px solid ${C.orange}` : `1.5px solid transparent`,
          color: C.dark,
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
        onFocus={(e) => {
          if (!error) e.target.style.border = `1.5px solid ${C.indigo}`;
          e.target.style.backgroundColor = C.white;
        }}
        onBlur={(e) => {
          if (!error) e.target.style.border = `1.5px solid transparent`;
          e.target.style.backgroundColor = C.inputBg;
        }}
      />

      {rightElement && (
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
          {rightElement}
        </div>
      )}
    </div>

    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="text-xs font-medium"
          style={{ color: C.orange }}
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
);

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const LoginModal = ({ isOpen, onClose, onSwitchToSignup }: LoginModalProps) => {
  const [mode, setMode] = useState<LoginMode>('tenant');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});

  const { setUser } = useAuthStore();

  // ── Validation ──────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const { user, accessToken } = await loginUser({ email, password, mode });
      setUser(user, accessToken);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';

      if (
        message.includes('UserNotFoundException') ||
        message.includes('NotAuthorizedException')
      ) {
        setErrors({ general: 'Incorrect email or password' });
      } else if (message.includes('UserNotConfirmedException')) {
        setErrors({ general: 'Please verify your email before logging in' });
      } else if (message.includes('TooManyRequestsException')) {
        setErrors({ general: 'Too many attempts. Please try again later' });
      } else if (message.includes('NotAdmin') || message.includes('AccessDenied')) {
        setErrors({ general: 'You do not have admin access' });
      } else {
        setErrors({ general: message });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Mode switch — reset errors + fields ─────────────────────────────────
  const handleModeSwitch = (newMode: LoginMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    setEmail('');
    setPassword('');
    setErrors({});
    setShowPassword(false);
  };

  // ── Reset on close ───────────────────────────────────────────────────────
  const handleClose = () => {
    if (isLoading) return;
    setMode('tenant');
    setEmail('');
    setPassword('');
    setErrors({});
    setShowPassword(false);
    onClose();
  };

  const isAdmin = mode === 'admin';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              backgroundColor: 'rgba(0,0,0,0.45)',
              backdropFilter: 'blur(6px)',
            }}
            onClick={handleClose}
          >
            {/* ── Modal Panel ── */}
            <motion.div
              key="modal"
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl p-8"
              style={{
                backgroundColor: C.white,
                boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
              }}
            >
              {/* ── Close Button ── */}
              <button
                onClick={handleClose}
                disabled={isLoading}
                className="absolute top-5 right-5 w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200"
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  color: C.muted,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = C.inputBg;
                  e.currentTarget.style.color = C.dark;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = C.muted;
                }}
              >
                <X size={16} />
              </button>

              {/* ── Header ── */}
              <div className="flex flex-col items-center mb-6">
                {/* Logo mark — color shifts for admin */}
                <motion.div
                  animate={{
                    backgroundColor: isAdmin ? C.dark : C.indigo,
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                >
                  <GitMerge size={20} color={C.white} />
                </motion.div>

                <h2
                  className="text-2xl font-bold mb-1"
                  style={{
                    color: C.dark,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    letterSpacing: '-0.01em',
                  }}
                >
                  Welcome back
                </h2>
                <p className="text-sm" style={{ color: C.muted }}>
                  Sign in to your Reconix account
                </p>
              </div>

              {/* ── Mode Toggle ── */}
              <div
                className="flex rounded-xl p-1 mb-6"
                style={{ backgroundColor: C.inputBg }}
              >
                {/* Tenant */}
                <button
                  type="button"
                  onClick={() => handleModeSwitch('tenant')}
                  disabled={isLoading}
                  className="relative flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    color: mode === 'tenant' ? C.dark : C.faint,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  {/* Active pill */}
                  <AnimatePresence>
                    {mode === 'tenant' && (
                      <motion.div
                        layoutId="mode-pill"
                        className="absolute inset-0 rounded-lg"
                        style={{
                          backgroundColor: C.white,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        }}
                        initial={false}
                        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      />
                    )}
                  </AnimatePresence>
                  <span className="relative z-10 flex items-center gap-1.5">
                    <User size={14} />
                    Merchant
                  </span>
                </button>

                {/* Admin */}
                <button
                  type="button"
                  onClick={() => handleModeSwitch('admin')}
                  disabled={isLoading}
                  className="relative flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    color: mode === 'admin' ? C.dark : C.faint,
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  <AnimatePresence>
                    {mode === 'admin' && (
                      <motion.div
                        layoutId="mode-pill"
                        className="absolute inset-0 rounded-lg"
                        style={{
                          backgroundColor: C.white,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        }}
                        initial={false}
                        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      />
                    )}
                  </AnimatePresence>
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Shield size={14} />
                    Admin
                  </span>
                </button>
              </div>

              {/* ── Admin notice pill ── */}
              <AnimatePresence>
                {isAdmin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-medium overflow-hidden"
                    style={{
                      backgroundColor: 'rgba(10,10,10,0.04)',
                      border: '1px solid rgba(10,10,10,0.08)',
                      color: C.body,
                    }}
                  >
                    <Shield size={13} style={{ color: C.dark, flexShrink: 0 }} />
                    Internal access only — for the Reconix team
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── General Error ── */}
              <AnimatePresence>
                {errors.general && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mb-5 px-4 py-3 rounded-xl text-sm font-medium"
                    style={{
                      backgroundColor: `${C.orange}10`,
                      border: `1px solid ${C.orange}30`,
                      color: C.orange,
                    }}
                  >
                    {errors.general}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── Form ── */}
              <AnimatePresence mode="wait">
                <motion.form
                  key={mode}
                  initial={{ opacity: 0, x: isAdmin ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isAdmin ? -20 : 20 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-4"
                >
                  {/* Email */}
                  <InputField
                    label={isAdmin ? 'Admin email' : 'Email address'}
                    type="email"
                    value={email}
                    onChange={(v) => {
                      setEmail(v);
                      if (errors.email)
                        setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder={
                      isAdmin ? 'admin@reconix.in' : 'you@company.com'
                    }
                    icon={<Mail size={16} />}
                    error={errors.email}
                    disabled={isLoading}
                  />

                  {/* Password */}
                  <InputField
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(v) => {
                      setPassword(v);
                      if (errors.password)
                        setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    placeholder="Enter your password"
                    icon={<Lock size={16} />}
                    error={errors.password}
                    disabled={isLoading}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: C.faint,
                          padding: 0,
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    }
                  />

                  {/* Forgot Password — only for tenant */}
                  {!isAdmin && (
                    <div className="flex justify-end -mt-1">
                      <button
                        type="button"
                        className="text-xs font-semibold transition-colors duration-200"
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: C.indigo,
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color = C.indigoDark)
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = C.indigo)
                        }
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={
                      !isLoading
                        ? {
                            backgroundColor: isAdmin ? '#1a1a1a' : C.indigoDark,
                            y: -1,
                          }
                        : {}
                    }
                    whileTap={!isLoading ? { scale: 0.98 } : {}}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm mt-1 transition-colors duration-200"
                    style={{
                      backgroundColor: isLoading
                        ? `${isAdmin ? C.dark : C.indigo}80`
                        : isAdmin
                        ? C.dark
                        : C.indigo,
                      color: C.white,
                      border: 'none',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    {isLoading ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.8,
                            ease: 'linear',
                          }}
                        >
                          <Loader2 size={16} />
                        </motion.div>
                        Signing in...
                      </>
                    ) : (
                      <>
                        {isAdmin ? (
                          <>
                            <Shield size={15} /> Sign in as Admin
                          </>
                        ) : (
                          <>
                            Sign in <ArrowRight size={15} />
                          </>
                        )}
                      </>
                    )}
                  </motion.button>
                </motion.form>
              </AnimatePresence>

              {/* ── Divider + Signup — only for tenant mode ── */}
              <AnimatePresence>
                {!isAdmin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="flex items-center gap-3 my-6">
                      <div
                        className="flex-1 h-px"
                        style={{ backgroundColor: C.border }}
                      />
                      <span className="text-xs" style={{ color: C.faint }}>
                        New to Reconix?
                      </span>
                      <div
                        className="flex-1 h-px"
                        style={{ backgroundColor: C.border }}
                      />
                    </div>

                    <motion.button
                      type="button"
                      onClick={onSwitchToSignup}
                      disabled={isLoading}
                      whileHover={{ backgroundColor: C.inputBg }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 rounded-xl font-semibold text-sm transition-colors duration-200"
                      style={{
                        backgroundColor: 'transparent',
                        color: C.dark,
                        border: `1.5px solid ${C.border}`,
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      Create an account
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LoginModal;
