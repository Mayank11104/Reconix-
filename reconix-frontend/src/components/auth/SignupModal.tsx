import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  User,
  Building2,
  CheckCircle2,
  GitMerge,
} from 'lucide-react';
import { signupUser, confirmSignupUser } from '../../services/auth.service';

// ─── Design Tokens ───────────────────────────────────────────────────────────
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

// ─── Props ───────────────────────────────────────────────────────────────────
interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

// ─── Step Type ────────────────────────────────────────────────────────────────
type Step = 'details' | 'verify' | 'success';

// ─── Field Errors ─────────────────────────────────────────────────────────────
interface FieldErrors {
  fullName?: string;
  companyName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  code?: string;
  general?: string;
}

// ─── Reusable Input Field ─────────────────────────────────────────────────────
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
          border: error
            ? `1.5px solid ${C.orange}`
            : `1.5px solid transparent`,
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

// ─── Password Strength Indicator ──────────────────────────────────────────────
const PasswordStrength = ({ password }: { password: string }) => {
  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'One uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'One number', pass: /[0-9]/.test(password) },
    { label: 'One special character', pass: /[^A-Za-z0-9]/.test(password) },
  ];

  const passed = checks.filter((c) => c.pass).length;
  const strengthColor =
    passed <= 1
      ? C.orange
      : passed <= 2
      ? C.faint
      : passed === 3
      ? '#C9962A'
      : C.green;

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="flex flex-col gap-2 mt-2"
    >
      {/* Strength Bar */}
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{
              backgroundColor:
                passed >= level ? strengthColor : 'rgba(0,0,0,0.08)',
            }}
          />
        ))}
      </div>

      {/* Checks */}
      <div className="grid grid-cols-2 gap-1">
        {checks.map((c) => (
          <div key={c.label} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: c.pass
                  ? `${C.green}15`
                  : 'rgba(0,0,0,0.06)',
              }}
            >
              {c.pass && (
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: C.green }}
                />
              )}
            </div>
            <span
              className="text-xs"
              style={{ color: c.pass ? C.green : C.faint }}
            >
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// ─── OTP Input ────────────────────────────────────────────────────────────────
const OTPInput = ({
  value,
  onChange,
  error,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: string;
  disabled?: boolean;
}) => {
  const digits = Array(6).fill('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const val = e.target.value.replace(/\D/g, '');
    if (!val) {
      const newVal = value.split('');
      newVal[index] = '';
      onChange(newVal.join(''));
      return;
    }
    const digit = val[val.length - 1];
    const newVal = value.split('');
    newVal[index] = digit;
    onChange(newVal.join(''));
    if (index < 5) {
      const next = document.getElementById(`otp-${index + 1}`);
      next?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      const prev = document.getElementById(`otp-${index - 1}`);
      prev?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    onChange(pasted.padEnd(6, '').slice(0, 6));
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold" style={{ color: C.body }}>
        Verification code
      </label>
      <div className="flex gap-2 justify-center">
        {digits.map((_, i) => (
          <input
            key={i}
            id={`otp-${i}`}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value[i] ?? ''}
            onChange={(e) => handleChange(e, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={handlePaste}
            disabled={disabled}
            className="w-11 h-12 text-center text-lg font-bold rounded-xl outline-none transition-all duration-200"
            style={{
              backgroundColor: value[i] ? C.white : C.inputBg,
              border: error
                ? `1.5px solid ${C.orange}`
                : value[i]
                ? `1.5px solid ${C.indigo}`
                : `1.5px solid transparent`,
              color: C.dark,
              fontFamily: "'IBM Plex Mono', monospace",
            }}
            onFocus={(e) => {
              if (!error) e.target.style.border = `1.5px solid ${C.indigo}`;
            }}
            onBlur={(e) => {
              if (!value[i] && !error)
                e.target.style.border = `1.5px solid transparent`;
            }}
          />
        ))}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs font-medium text-center"
            style={{ color: C.orange }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const SignupModal = ({
  isOpen,
  onClose,
  onSwitchToLogin,
}: SignupModalProps) => {
  const [step, setStep] = useState<Step>('details');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // ── Validate ──────────────────────────────────────────────────────────────
  const validateDetails = (): boolean => {
    const newErrors: FieldErrors = {};

    if (!fullName.trim())
      newErrors.fullName = 'Full name is required';
    if (!companyName.trim())
      newErrors.companyName = 'Company name is required';
    if (!email.trim())
      newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = 'Enter a valid email address';
    if (!password)
      newErrors.password = 'Password is required';
    else if (password.length < 8)
      newErrors.password = 'Must be at least 8 characters';
    else if (!/[A-Z]/.test(password))
      newErrors.password = 'Must contain an uppercase letter';
    else if (!/[0-9]/.test(password))
      newErrors.password = 'Must contain a number';
    else if (!/[^A-Za-z0-9]/.test(password))
      newErrors.password = 'Must contain a special character';
    if (!confirmPassword)
      newErrors.confirmPassword = 'Please confirm your password';
    else if (password !== confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Step 1 Submit ─────────────────────────────────────────────────────────
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDetails()) return;
    setIsLoading(true);
    setErrors({});
    try {
      await signupUser({ email, password, fullName, companyName });
      setStep('verify');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong';
      if (message.includes('UsernameExistsException'))
        setErrors({ email: 'An account with this email already exists' });
      else if (message.includes('InvalidPasswordException'))
        setErrors({ password: 'Password does not meet requirements' });
      else
        setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2 Submit ─────────────────────────────────────────────────────────
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setErrors({ code: 'Enter the 6-digit code sent to your email' });
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      await confirmSignupUser(email, otpCode);
      setStep('success');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong';
      if (message.includes('CodeMismatchException'))
        setErrors({ code: 'Incorrect code. Please try again' });
      else if (message.includes('ExpiredCodeException'))
        setErrors({ code: 'Code has expired. Please request a new one' });
      else
        setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  // ── Reset on close ────────────────────────────────────────────────────────
  const handleClose = () => {
    if (isLoading) return;
    setStep('details');
    setFullName('');
    setCompanyName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setOtpCode('');
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
    onClose();
  };

  const stepNumber = step === 'details' ? 1 : step === 'verify' ? 2 : 3;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="signup-backdrop"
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
          <motion.div
            key="signup-modal"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-2xl p-8"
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
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: C.indigo }}
              >
                <GitMerge size={20} color={C.white} />
              </div>
              <h2
                className="text-2xl font-bold mb-1"
                style={{
                  color: C.dark,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              >
                {step === 'details' && 'Create your account'}
                {step === 'verify' && 'Verify your email'}
                {step === 'success' && "You're all set!"}
              </h2>
              <p className="text-sm" style={{ color: C.muted }}>
                {step === 'details' && 'Start reconciling payments in minutes'}
                {step === 'verify' && `We sent a 6-digit code to ${email}`}
                {step === 'success' &&
                  'Your account has been created successfully'}
              </p>
            </div>

            {/* ── Step Indicator ── */}
            {step !== 'success' && (
              <div className="flex items-center gap-2 mb-6">
                {[1, 2].map((s) => (
                  <div key={s} className="flex items-center gap-2 flex-1">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all duration-300"
                      style={{
                        backgroundColor:
                          stepNumber >= s ? C.indigo : 'rgba(0,0,0,0.07)',
                        color: stepNumber >= s ? C.white : C.faint,
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}
                    >
                      {s}
                    </div>
                    {s < 2 && (
                      <div
                        className="flex-1 h-px transition-all duration-300"
                        style={{
                          backgroundColor:
                            stepNumber > s ? C.indigo : 'rgba(0,0,0,0.08)',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ── General Error ── */}
            <AnimatePresence>
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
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

            {/* ══ STEP 1 — Details ══ */}
            <AnimatePresence mode="wait">
              {step === 'details' && (
                <motion.form
                  key="details"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSignup}
                  className="grid grid-cols-2 gap-4"
                >
                  {/* Full Name — col 1 */}
                  <InputField
                    label="Full name"
                    type="text"
                    value={fullName}
                    onChange={(v) => {
                      setFullName(v);
                      if (errors.fullName)
                        setErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    placeholder="Rahul Sharma"
                    icon={<User size={16} />}
                    error={errors.fullName}
                    disabled={isLoading}
                  />

                  {/* Company Name — col 2 */}
                  <InputField
                    label="Company name"
                    type="text"
                    value={companyName}
                    onChange={(v) => {
                      setCompanyName(v);
                      if (errors.companyName)
                        setErrors((p) => ({ ...p, companyName: undefined }));
                    }}
                    placeholder="Acme Corp"
                    icon={<Building2 size={16} />}
                    error={errors.companyName}
                    disabled={isLoading}
                  />

                  {/* Email — full width */}
                  <div className="col-span-2">
                    <InputField
                      label="Work email"
                      type="email"
                      value={email}
                      onChange={(v) => {
                        setEmail(v);
                        if (errors.email)
                          setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@company.com"
                      icon={<Mail size={16} />}
                      error={errors.email}
                      disabled={isLoading}
                    />
                  </div>

                  {/* Password — col 1 */}
                  <div className="col-span-1">
                    <InputField
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(v) => {
                        setPassword(v);
                        if (errors.password)
                          setErrors((p) => ({ ...p, password: undefined }));
                      }}
                      placeholder="Create a strong password"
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
                    <AnimatePresence>
                      {password && <PasswordStrength password={password} />}
                    </AnimatePresence>
                  </div>

                  {/* Confirm Password — col 2 */}
                  <div className="col-span-1 flex flex-col justify-start">
                    <InputField
                      label="Confirm password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(v) => {
                        setConfirmPassword(v);
                        if (errors.confirmPassword)
                          setErrors((p) => ({
                            ...p,
                            confirmPassword: undefined,
                          }));
                      }}
                      placeholder="Repeat your password"
                      icon={<Lock size={16} />}
                      error={errors.confirmPassword}
                      disabled={isLoading}
                      rightElement={
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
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
                          {showConfirmPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      }
                    />
                  </div>

                  {/* Submit — full width */}
                  <div className="col-span-2">
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={
                        !isLoading
                          ? { backgroundColor: C.indigoDark, y: -1 }
                          : {}
                      }
                      whileTap={!isLoading ? { scale: 0.98 } : {}}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm"
                      style={{
                        backgroundColor: isLoading
                          ? `${C.indigo}80`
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
                          Creating account...
                        </>
                      ) : (
                        <>
                          Create account <ArrowRight size={15} />
                        </>
                      )}
                    </motion.button>
                  </div>

                  {/* Divider — full width */}
                  <div className="col-span-2 flex items-center gap-3">
                    <div
                      className="flex-1 h-px"
                      style={{ backgroundColor: C.border }}
                    />
                    <span className="text-xs" style={{ color: C.faint }}>
                      Already have an account?
                    </span>
                    <div
                      className="flex-1 h-px"
                      style={{ backgroundColor: C.border }}
                    />
                  </div>

                  {/* Switch to Login — full width */}
                  <div className="col-span-2">
                    <motion.button
                      type="button"
                      onClick={onSwitchToLogin}
                      disabled={isLoading}
                      whileHover={{ backgroundColor: C.inputBg }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 rounded-xl font-semibold text-sm"
                      style={{
                        backgroundColor: 'transparent',
                        color: C.dark,
                        border: `1.5px solid ${C.border}`,
                        cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      Sign in instead
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {/* ══ STEP 2 — OTP Verify ══ */}
              {step === 'verify' && (
                <motion.form
                  key="verify"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleVerify}
                  className="flex flex-col gap-5"
                >
                  {/* Email reminder */}
                  <div
                    className="flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{
                      backgroundColor: `${C.indigo}08`,
                      border: `1px solid ${C.indigo}18`,
                    }}
                  >
                    <Mail
                      size={16}
                      style={{ color: C.indigo, flexShrink: 0 }}
                    />
                    <span
                      className="text-sm font-medium truncate"
                      style={{
                        color: C.dark,
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}
                    >
                      {email}
                    </span>
                  </div>

                  {/* OTP */}
                  <OTPInput
                    value={otpCode}
                    onChange={(v) => {
                      setOtpCode(v);
                      if (errors.code)
                        setErrors((p) => ({ ...p, code: undefined }));
                    }}
                    error={errors.code}
                    disabled={isLoading}
                  />

                  {/* Resend */}
                  <div className="text-center">
                    <span className="text-xs" style={{ color: C.faint }}>
                      Didn't receive it?{' '}
                    </span>
                    <button
                      type="button"
                      className="text-xs font-semibold"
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
                      Resend code
                    </button>
                  </div>

                  {/* Verify Button */}
                  <motion.button
                    type="submit"
                    disabled={isLoading || otpCode.length !== 6}
                    whileHover={
                      !isLoading && otpCode.length === 6
                        ? { backgroundColor: C.indigoDark, y: -1 }
                        : {}
                    }
                    whileTap={
                      !isLoading && otpCode.length === 6
                        ? { scale: 0.98 }
                        : {}
                    }
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm"
                    style={{
                      backgroundColor:
                        isLoading || otpCode.length !== 6
                          ? `${C.indigo}50`
                          : C.indigo,
                      color: C.white,
                      border: 'none',
                      cursor:
                        isLoading || otpCode.length !== 6
                          ? 'not-allowed'
                          : 'pointer',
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
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify email <ArrowRight size={15} />
                      </>
                    )}
                  </motion.button>

                  {/* Back */}
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    disabled={isLoading}
                    className="text-xs font-medium text-center"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: C.muted,
                    }}
                  >
                    ← Back to details
                  </button>
                </motion.form>
              )}

              {/* ══ STEP 3 — Success ══ */}
              {step === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-5 py-4"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 200,
                      damping: 15,
                      delay: 0.1,
                    }}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${C.green}15` }}
                  >
                    <CheckCircle2 size={32} style={{ color: C.green }} />
                  </motion.div>

                  <div className="text-center">
                    <p className="text-sm mb-1" style={{ color: C.muted }}>
                      Welcome to Reconix,
                    </p>
                    <p
                      className="text-base font-bold"
                      style={{ color: C.dark }}
                    >
                      {fullName}
                    </p>
                  </div>

                  <div
                    className="w-full px-4 py-3 rounded-xl text-sm text-center"
                    style={{
                      backgroundColor: `${C.green}08`,
                      border: `1px solid ${C.green}20`,
                      color: C.muted,
                    }}
                  >
                    Your account is verified. Sign in to get started.
                  </div>

                  <motion.button
                    whileHover={{ backgroundColor: C.indigoDark, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      handleClose();
                      onSwitchToLogin();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm"
                    style={{
                      backgroundColor: C.indigo,
                      color: C.white,
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Sign in to your account <ArrowRight size={15} />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SignupModal;
