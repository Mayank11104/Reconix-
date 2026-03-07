import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  AnimatePresence,
  useSpring,
  useMotionValue,
} from 'framer-motion';
import {
  Zap,
  BarChart3,
  Upload,
  FileText,
  Bell,
  Building2,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Circle,
  GitMerge,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import '@fontsource/plus-jakarta-sans/300.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import LoginModal from '../components/auth/LoginModal';
import SignupModal from '../components/auth/SignupModal';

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
  green: '#2D9E6B',
  orange: '#F25C2B',
  gold: '#C9962A',
  cyan: '#0891B2',
} as const;

// ─── Animation Variants ────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 48 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    transition: { duration: 0.6, delay: i * 0.08 },
  }),
};

const slideLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: (i = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, delay: i * 0.13, ease: [0.22, 1, 0.36, 1] },
  }),
};

const slideRight = {
  hidden: { opacity: 0, x: 60 },
  visible: (i = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, delay: i * 0.13, ease: [0.22, 1, 0.36, 1] },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.65, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

// ─── Scroll helper ─────────────────────────────────────────────────────────
const scrollTo = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ─── Animated Text ─────────────────────────────────────────────────────────
const AnimatedText = ({
  text,
  className = '',
  style = {},
  delay = 0,
}: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) => {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap gap-x-2 ${className}`} style={style}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{
            duration: 0.5,
            delay: delay + i * 0.06,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

// ─── Tilt Card ─────────────────────────────────────────────────────────────
const TiltCard = ({
  children,
  className = '',
  style = {},
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), {
    stiffness: 300,
    damping: 30,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), {
    stiffness: 300,
    damping: 30,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', ...style }}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
};

// ─── Section Wrapper ───────────────────────────────────────────────────────
const Section = ({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, margin: '-80px' });
  return (
    <motion.section
      ref={ref}
      id={id}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={`px-6 md:px-12 lg:px-24 ${className}`}
    >
      {children}
    </motion.section>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════════════════════════════════════
const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);

  useEffect(() => {
    const unsub = scrollY.on('change', (v) => setScrolled(v > 40));
    return () => unsub();
  }, [scrollY]);

  useEffect(() => {
    const handler = () => setSignupOpen(true);
    document.addEventListener('open-signup', handler);
    return () => document.removeEventListener('open-signup', handler);
  }, []);

  return (
    <div
      style={{
        backgroundColor: C.bg,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        color: C.dark,
        overflowX: 'hidden',
      }}
    >
      <Navbar
        scrolled={scrolled}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onLoginClick={() => setLoginOpen(true)}
        onSignupClick={() => setSignupOpen(true)}
      />
      <HeroSection />
      <ProblemSection />
      <HowItWorksSection />
      <MatchStatusSection />
      <FeaturesSection />
      <StatsSection />
      <CTASection />
      <Footer />
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSwitchToSignup={() => {
          setLoginOpen(false);
          setSignupOpen(true);
        }}
      />
      <SignupModal
        isOpen={signupOpen}
        onClose={() => setSignupOpen(false)}
        onSwitchToLogin={() => {
          setSignupOpen(false);
          setLoginOpen(true);
        }}
      />
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// NAVBAR
// ══════════════════════════════════════════════════════════════════════════
const Navbar = ({
  scrolled,
  mobileMenuOpen,
  setMobileMenuOpen,
  onLoginClick,
  onSignupClick,
}: {
  scrolled: boolean;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  onLoginClick: () => void;
  onSignupClick: () => void;
}) => (
  <motion.nav
    initial={{ y: -20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
    style={{
      backgroundColor: scrolled ? 'rgba(255,255,255,0.92)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(0,0,0,0.07)' : 'none',
      boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.06)' : 'none',
    }}
  >
    <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 h-16 flex items-center justify-between">
      {/* Logo */}
      <div
        className="flex items-center gap-2.5 cursor-pointer"
        onClick={() => scrollTo('hero')}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: C.indigo }}
        >
          <GitMerge size={16} color={C.white} />
        </div>
        <span
          className="font-bold text-lg tracking-tight"
          style={{ color: C.dark }}
        >
          Reconix
        </span>
      </div>

      {/* Desktop Links */}
      <div className="hidden md:flex items-center gap-8">
        {[
          { label: 'Features', id: 'features' },
          { label: 'How it Works', id: 'how-it-works' },
          { label: 'Match Status', id: 'match-status' },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => scrollTo(item.id)}
            className="text-sm font-medium transition-colors duration-200"
            style={{
              color: C.muted,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = C.indigo)}
            onMouseLeave={(e) => (e.currentTarget.style.color = C.muted)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* CTA Buttons */}
      <div className="hidden md:flex items-center gap-2">
        <motion.button
          onClick={onLoginClick}
          whileHover={{ color: C.indigo, backgroundColor: 'rgba(92,71,245,0.06)' }}
          whileTap={{ scale: 0.97 }}
          className="text-sm font-semibold px-4 py-2 rounded-lg transition-colors duration-200"
          style={{ color: C.dark, background: 'none', border: 'none', cursor: 'pointer' }}
        >
          Log in
        </motion.button>
        <motion.button
          onClick={onSignupClick}
          whileHover={{ backgroundColor: C.indigoDark, y: -1, boxShadow: '0 6px 20px rgba(92,71,245,0.3)' }}
          whileTap={{ scale: 0.97 }}
          className="text-sm font-semibold px-5 py-2 rounded-lg flex items-center gap-2"
          style={{
            backgroundColor: C.indigo,
            color: C.white,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Get Started <ArrowRight size={14} />
        </motion.button>
      </div>

      {/* Mobile Toggle */}
      <button
        className="md:hidden p-2 rounded-lg"
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.dark }}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </div>

    {/* Mobile Menu */}
    <AnimatePresence>
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden px-6 pb-6 flex flex-col gap-1"
          style={{ backgroundColor: 'rgba(255,255,255,0.98)', borderTop: '1px solid rgba(0,0,0,0.06)' }}
        >
          {[
            { label: 'Features', id: 'features' },
            { label: 'How it Works', id: 'how-it-works' },
            { label: 'Match Status', id: 'match-status' },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => {
                scrollTo(item.id);
                setMobileMenuOpen(false);
              }}
              className="text-sm font-medium py-3 text-left rounded-lg px-2 transition-colors duration-150"
              style={{ color: C.muted, background: 'none', border: 'none', cursor: 'pointer' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.indigo)}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.muted)}
            >
              {item.label}
            </button>
          ))}
          <div className="h-px my-2" style={{ backgroundColor: 'rgba(0,0,0,0.06)' }} />
          <button
            onClick={onSignupClick}
            className="text-sm font-semibold px-4 py-3 rounded-xl mt-1"
            style={{
              backgroundColor: C.indigo,
              color: C.white,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Get Started
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.nav>
);

// ══════════════════════════════════════════════════════════════════════════
// HERO
// ══════════════════════════════════════════════════════════════════════════
const HeroSection = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section
      ref={ref}
      id="hero"
      className="pt-32 pb-20 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto relative"
    >
      <motion.div style={{ y: heroY, opacity: heroOpacity }}>
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <span
            className="text-xs font-semibold px-4 py-1.5 rounded-full"
            style={{
              backgroundColor: `${C.indigo}14`,
              color: C.indigo,
              border: `1px solid ${C.indigo}30`,
              letterSpacing: '0.02em',
            }}
          >
            Built for Razorpay Merchants in India
          </span>
        </motion.div>

        {/* Headline */}
        <h1
          className="text-center text-5xl md:text-7xl font-bold leading-tight mb-6"
          style={{ color: C.dark, letterSpacing: '-0.02em' }}
        >
          <AnimatedText text="Reconcile Payments." delay={0.2} />
          <br />
          <AnimatedText text="Automatically." delay={0.5} />
        </h1>

        {/* Subtext */}
        <div
          className="text-center text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ color: C.muted }}
        >
          <AnimatedText
            text="Reconix automatically matches every Razorpay webhook against your merchant ledger and bank statement in real-time — eliminating manual reconciliation forever."
            delay={0.7}
          />
        </div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6"
        >
          <motion.button
            onClick={() => document.dispatchEvent(new CustomEvent('open-signup'))}
            whileHover={{
              backgroundColor: C.indigoDark,
              y: -2,
              boxShadow: '0 8px 28px rgba(92,71,245,0.38)',
            }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm"
            style={{
              backgroundColor: C.indigo,
              color: C.white,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Get Started <ArrowRight size={16} />
          </motion.button>
          <motion.button
            whileHover={{ borderColor: C.indigo, color: C.indigo, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200"
            style={{
              backgroundColor: C.white,
              color: C.dark,
              border: `1px solid rgba(0,0,0,0.1)`,
              cursor: 'pointer',
            }}
            onClick={() => scrollTo('how-it-works')}
          >
            See How It Works
          </motion.button>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="flex justify-center mb-12"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            style={{ color: C.faint, cursor: 'pointer' }}
            onClick={() => scrollTo('how-it-works')}
          >
            <ChevronDown size={22} />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Reconciliation Visual */}
      <motion.div style={{ scale: visualScale, y: visualY }}>
        <ReconciliationVisual />
      </motion.div>
    </section>
  );
};

// ─── 3-Way Reconciliation Visual ──────────────────────────────────────────
const ReconciliationVisual = () => {
  const sources = [
    {
      label: 'Razorpay',
      icon: '⚡',
      color: C.indigo,
      bg: `${C.indigo}10`,
      border: `${C.indigo}25`,
      rows: [
        { id: 'pay_ABC123XYZ', amount: '₹4,882.00', status: 'captured' },
        { id: 'pay_DEF456UVW', amount: '₹9,764.00', status: 'captured' },
        { id: 'pay_GHI789RST', amount: '₹2,441.00', status: 'failed' },
      ],
    },
    {
      label: 'Merchant Ledger',
      icon: '📒',
      color: C.green,
      bg: `${C.green}10`,
      border: `${C.green}25`,
      rows: [
        { id: 'ORD-2026-001', amount: '₹5,000.00', status: 'expected' },
        { id: 'ORD-2026-002', amount: '₹10,000.00', status: 'expected' },
        { id: 'ORD-2026-003', amount: '₹2,500.00', status: 'expected' },
      ],
    },
    {
      label: 'Bank Statement',
      icon: '🏦',
      color: C.gold,
      bg: `${C.gold}10`,
      border: `${C.gold}25`,
      rows: [
        { id: 'UTR-987654321', amount: '₹4,882.00', status: 'credited' },
        { id: 'UTR-987654322', amount: '₹9,764.00', status: 'credited' },
        { id: 'UTR-987654323', amount: '—', status: 'missing' },
      ],
    },
  ];

  const results = [
    { label: 'Matched', color: C.green, bg: `${C.green}12`, icon: '✅' },
    { label: 'Matched', color: C.green, bg: `${C.green}12`, icon: '✅' },
    { label: 'Mismatch', color: C.orange, bg: `${C.orange}12`, icon: '❌' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-6xl mx-auto"
    >
      <div
        className="rounded-2xl p-6 md:p-8"
        style={{
          backgroundColor: C.white,
          border: '1px solid rgba(0,0,0,0.07)',
          boxShadow: '0 8px 48px rgba(0,0,0,0.09)',
        }}
      >
        {/* Live Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: C.green }}
            />
            <span
              className="text-xs font-semibold tracking-widest"
              style={{ color: C.muted }}
            >
              LIVE RECONCILIATION ENGINE
            </span>
          </div>
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ backgroundColor: `${C.green}12`, color: C.green }}
          >
            3 payments processed
          </span>
        </div>

        {/* 3 Source Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {sources.map((source, si) => (
            <motion.div
              key={source.label}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 + si * 0.15 }}
              className="rounded-xl p-4"
              style={{
                backgroundColor: source.bg,
                border: `1px solid ${source.border}`,
              }}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">{source.icon}</span>
                <span
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{ color: source.color }}
                >
                  {source.label}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {source.rows.map((row, ri) => (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 1.2 + si * 0.15 + ri * 0.08,
                    }}
                    className="rounded-lg p-2.5"
                    style={{ backgroundColor: C.white }}
                  >
                    <div
                      className="text-xs mb-1 truncate"
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        color: C.muted,
                        fontWeight: 500,
                      }}
                    >
                      {row.id}
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-sm font-semibold"
                        style={{
                          fontFamily: "'IBM Plex Mono', monospace",
                          color: C.dark,
                        }}
                      >
                        {row.amount}
                      </span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{
                          backgroundColor: source.bg,
                          color: source.color,
                        }}
                      >
                        {row.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className="flex-1 h-px"
            style={{ backgroundColor: 'rgba(0,0,0,0.07)' }}
          />
          <span
            className="text-xs font-semibold px-3 tracking-widest"
            style={{ color: C.muted }}
          >
            RECONIX MATCH RESULTS
          </span>
          <div
            className="flex-1 h-px"
            style={{ backgroundColor: 'rgba(0,0,0,0.07)' }}
          />
        </div>

        {/* Result Badges */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {results.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 1.6 + i * 0.1 }}
              className="rounded-xl p-3 flex items-center justify-center gap-2"
              style={{
                backgroundColor: r.bg,
                border: `1px solid ${r.color}20`,
              }}
            >
              <span className="text-base">{r.icon}</span>
              <span className="text-sm font-bold" style={{ color: r.color }}>
                {r.label}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Fee Breakdown Row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.9 }}
          className="rounded-xl p-3 flex flex-wrap items-center gap-x-3 gap-y-1"
          style={{
            backgroundColor: `${C.indigo}07`,
            border: `1px solid ${C.indigo}15`,
          }}
        >
          <span className="text-xs" style={{ color: C.muted }}>
            Fee breakdown — ORD-2026-001:
          </span>
          {[
            { label: '₹5,000 gross', color: C.dark },
            { label: '→', color: '#ccc' },
            { label: '− ₹100 fee', color: C.orange },
            { label: '→', color: '#ccc' },
            { label: '− ₹18 GST', color: C.orange },
            { label: '→', color: '#ccc' },
            { label: '₹4,882 net ✓', color: C.green },
          ].map((item, i) => (
            <span
              key={i}
              className="text-xs font-semibold"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                color: item.color,
              }}
            >
              {item.label}
            </span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// PROBLEM SECTION
// ══════════════════════════════════════════════════════════════════════════
const ProblemSection = () => {
  const problems = [
    {
      icon: '⏱',
      stat: '10+ hrs/week',
      title: 'Wasted on Manual Matching',
      desc: 'Finance teams spend entire days cross-checking Razorpay exports against Excel ledgers — every single week.',
    },
    {
      icon: '₹',
      stat: '₹50,000+/year',
      title: 'Lost to Undetected Errors',
      desc: 'Fee miscalculations and duplicate entries slip through manual checks, silently draining your revenue.',
    },
    {
      icon: '👁',
      stat: 'Zero visibility',
      title: 'Mismatches Found Too Late',
      desc: 'Discrepancies discovered weeks after they occur — when fixing them is expensive and stressful.',
    },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="problem">
      <motion.p
        variants={fadeIn}
        className="text-center text-xs font-bold uppercase tracking-widest mb-4"
        style={{ color: C.orange }}
      >
        The Problem
      </motion.p>

      <h2
        className="text-4xl md:text-5xl font-bold text-center mb-4"
        style={{ color: C.dark, letterSpacing: '-0.02em' }}
      >
        <AnimatedText text="Manual reconciliation is broken." delay={0.1} />
      </h2>

      <motion.p
        variants={fadeIn}
        custom={2}
        className="text-center text-lg mb-16 max-w-xl mx-auto leading-relaxed"
        style={{ color: C.muted }}
      >
        Every Razorpay merchant faces the same painful reality.
      </motion.p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {problems.map((p, i) => (
          <motion.div
            key={p.title}
            variants={slideLeft}
            custom={i}
            whileHover={{ y: -6, boxShadow: '0 20px 48px rgba(0,0,0,0.1)' }}
            className="rounded-2xl p-7 transition-shadow duration-300"
            style={{
              backgroundColor: C.white,
              border: '1px solid rgba(0,0,0,0.06)',
              boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
            }}
          >
            <div className="text-3xl mb-5">{p.icon}</div>
            <div
              className="text-2xl font-bold mb-2"
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                color: C.orange,
              }}
            >
              {p.stat}
            </div>
            <div
              className="text-base font-semibold mb-2"
              style={{ color: C.dark }}
            >
              {p.title}
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: C.muted }}
            >
              {p.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// HOW IT WORKS
// ══════════════════════════════════════════════════════════════════════════
const HowItWorksSection = () => {
  const steps = [
    {
      step: '01',
      title: 'Razorpay sends a webhook',
      desc: 'Every payment event — captured, failed, refunded — is instantly pushed to your Reconix endpoint.',
      detail: 'POST /webhooks/razorpay',
      color: C.indigo,
    },
    {
      step: '02',
      title: 'Reconix matches it',
      desc: 'Our engine compares the webhook against your uploaded ledger — checking Order ID, amount, fees, and GST.',
      detail: 'Matching engine < 500ms',
      color: C.green,
    },
    {
      step: '03',
      title: 'You see the result instantly',
      desc: 'Every payment gets a match status on your dashboard — no waiting, no spreadsheets, no manual effort.',
      detail: 'Dashboard updates in real-time',
      color: C.gold,
    },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="how-it-works">
      <motion.p
        variants={fadeIn}
        className="text-center text-xs font-bold uppercase tracking-widest mb-4"
        style={{ color: C.indigo }}
      >
        How It Works
      </motion.p>

      <h2
        className="text-4xl md:text-5xl font-bold text-center mb-4"
        style={{ color: C.dark, letterSpacing: '-0.02em' }}
      >
        <AnimatedText
          text="From webhook to reconciled in milliseconds."
          delay={0.1}
        />
      </h2>

      <motion.p
        variants={fadeIn}
        custom={2}
        className="text-center text-lg mb-20 max-w-xl mx-auto leading-relaxed"
        style={{ color: C.muted }}
      >
        Three steps. Fully automatic. Zero manual work.
      </motion.p>

      <div className="relative">
        {/* Connector line */}
        <div
          className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px"
          style={{ backgroundColor: 'rgba(0,0,0,0.08)', zIndex: 0 }}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          {steps.map((s, i) => (
            <motion.div key={s.step} variants={fadeUp} custom={i + 1}>
              <div className="flex justify-center mb-6">
                <motion.div
                  whileInView={{ scale: [0.8, 1.1, 1] }}
                  viewport={{ once: false, amount: 0.5 }}
                  transition={{ duration: 0.5, delay: i * 0.15 }}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{
                    backgroundColor: s.color,
                    color: C.white,
                    fontFamily: "'IBM Plex Mono', monospace",
                    boxShadow: `0 6px 20px ${s.color}40`,
                  }}
                >
                  {s.step}
                </motion.div>
              </div>

              <div
                className="rounded-2xl p-6 text-center"
                style={{
                  backgroundColor: C.white,
                  border: '1px solid rgba(0,0,0,0.06)',
                  boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
                }}
              >
                <h3
                  className="text-lg font-bold mb-3"
                  style={{ color: C.dark }}
                >
                  {s.title}
                </h3>
                <p
                  className="text-sm leading-relaxed mb-4"
                  style={{ color: C.muted }}
                >
                  {s.desc}
                </p>
                <span
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{
                    backgroundColor: `${s.color}12`,
                    color: s.color,
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                >
                  {s.detail}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// MATCH STATUS SECTION
// ══════════════════════════════════════════════════════════════════════════
const MatchStatusSection = () => {
  const statuses = [
    {
      icon: <CheckCircle2 size={18} />,
      label: 'Matched',
      desc: 'Payment reconciled perfectly against ledger and bank.',
      color: C.green,
      bg: `${C.green}10`,
      amount: '₹4,882.00',
      id: 'pay_ABC123XYZ',
    },
    {
      icon: <AlertTriangle size={18} />,
      label: 'Partial',
      desc: 'Match with explainable difference — gateway fee detected.',
      color: C.gold,
      bg: `${C.gold}10`,
      amount: '₹4,882.00',
      id: 'pay_DEF456UVW',
    },
    {
      icon: <XCircle size={18} />,
      label: 'Mismatch',
      desc: 'Unresolvable discrepancy — flagged for your review.',
      color: C.orange,
      bg: `${C.orange}10`,
      amount: '₹4,500.00',
      id: 'pay_GHI789RST',
    },
    {
      icon: <Circle size={18} />,
      label: 'Unmatched',
      desc: 'No corresponding ledger entry found for this payment.',
      color: C.cyan,
      bg: `${C.cyan}10`,
      amount: '₹2,441.00',
      id: 'pay_JKL012MNO',
    },
    {
      icon: <GitMerge size={18} />,
      label: 'Manually Matched',
      desc: 'Human override applied — action logged in audit trail.',
      color: C.indigo,
      bg: `${C.indigo}10`,
      amount: '₹9,764.00',
      id: 'pay_PQR345STU',
    },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="match-status">
      <motion.p
        variants={fadeIn}
        className="text-center text-xs font-bold uppercase tracking-widest mb-4"
        style={{ color: C.green }}
      >
        Match Intelligence
      </motion.p>

      <h2
        className="text-4xl md:text-5xl font-bold text-center mb-4"
        style={{ color: C.dark, letterSpacing: '-0.02em' }}
      >
        <AnimatedText text="Every payment. Fully explained." delay={0.1} />
      </h2>

      <motion.p
        variants={fadeIn}
        custom={2}
        className="text-center text-lg mb-16 max-w-xl mx-auto leading-relaxed"
        style={{ color: C.muted }}
      >
        Reconix gives every payment a match status — so nothing ever goes
        unexplained.
      </motion.p>

      <div className="max-w-3xl mx-auto flex flex-col gap-3">
        {statuses.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{
              duration: 0.55,
              delay: i * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ x: 6, boxShadow: '0 6px 24px rgba(0,0,0,0.08)' }}
            className="rounded-xl p-4 flex items-center gap-4 cursor-default"
            style={{
              backgroundColor: C.white,
              border: `1px solid ${s.color}22`,
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: s.bg, color: s.color }}
            >
              {s.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div
                className="text-sm font-bold mb-0.5"
                style={{ color: s.color }}
              >
                {s.label}
              </div>
              <div className="text-xs" style={{ color: C.muted }}>
                {s.desc}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div
                className="text-sm font-semibold"
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  color: C.dark,
                }}
              >
                {s.amount}
              </div>
              <div
                className="text-xs"
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  color: C.faint,
                }}
              >
                {s.id}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// FEATURES SECTION
// ══════════════════════════════════════════════════════════════════════════
const FeaturesSection = () => {
  const features = [
    {
      icon: <Zap size={20} />,
      title: 'Real-time Matching',
      desc: 'Every webhook triggers instant matching. Results appear on your dashboard in under 500ms.',
      color: C.indigo,
    },
    {
      icon: <BarChart3 size={20} />,
      title: 'Dashboard Analytics',
      desc: 'Visual breakdown of match rates, payment volumes, and discrepancy trends over time.',
      color: C.green,
    },
    {
      icon: <Upload size={20} />,
      title: 'CSV Ledger Upload',
      desc: 'Upload your merchant ledger CSV and Reconix maps every entry automatically.',
      color: C.indigo,
    },
    {
      icon: <FileText size={20} />,
      title: 'PDF & CSV Reports',
      desc: 'Generate audit-ready reconciliation reports for any date range in one click.',
      color: C.green,
    },
    {
      icon: <Bell size={20} />,
      title: 'Mismatch Alerts',
      desc: 'Instant notifications the moment a payment cannot be reconciled.',
      color: C.indigo,
    },
    {
      icon: <Building2 size={20} />,
      title: 'Bank UTR Matching',
      desc: 'Upload bank statements and match settlements via UTR numbers for 3-way verification.',
      color: C.green,
    },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="features">
      <motion.p
        variants={fadeIn}
        className="text-center text-xs font-bold uppercase tracking-widest mb-4"
        style={{ color: C.indigo }}
      >
        Features
      </motion.p>

      <h2
        className="text-4xl md:text-5xl font-bold text-center mb-4"
        style={{ color: C.dark, letterSpacing: '-0.02em' }}
      >
        <AnimatedText text="Everything you need." delay={0.1} />
        <br />
        <AnimatedText text="Nothing you don't." delay={0.4} />
      </h2>

      <motion.p
        variants={fadeIn}
        custom={2}
        className="text-center text-lg mb-16 max-w-xl mx-auto leading-relaxed"
        style={{ color: C.muted }}
      >
        Built specifically for Razorpay merchants who are done with manual
        reconciliation.
      </motion.p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f, i) => (
          <TiltCard key={f.title}>
            <motion.div
              variants={i % 2 === 0 ? slideLeft : slideRight}
              custom={Math.floor(i / 2)}
              whileHover={{ boxShadow: '0 20px 48px rgba(0,0,0,0.1)' }}
              className="rounded-2xl p-6 h-full"
              style={{
                backgroundColor: C.white,
                border: '1px solid rgba(0,0,0,0.06)',
                boxShadow: '0 2px 16px rgba(0,0,0,0.04)',
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: `${f.color}12`, color: f.color }}
              >
                {f.icon}
              </div>
              <h3
                className="text-base font-bold mb-2"
                style={{ color: C.dark }}
              >
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: C.muted }}>
                {f.desc}
              </p>
            </motion.div>
          </TiltCard>
        ))}
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// STATS SECTION
// ══════════════════════════════════════════════════════════════════════════
const CountUp = ({
  target,
  suffix = '',
}: {
  target: number;
  suffix?: string;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.5 });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 60, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView) {
      motionVal.set(target);
    } else {
      motionVal.set(0);
    }
  }, [inView, target, motionVal]);

  useEffect(() => {
    const unsub = spring.on('change', (v) => setDisplay(Math.round(v)));
    return () => unsub();
  }, [spring]);

  return (
    <span ref={ref} style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      {display}
      {suffix}
    </span>
  );
};

const StatsSection = () => {
  const stats = [
    {
      value: 98,
      suffix: '%',
      label: 'Average Match Rate',
      sub: 'across all merchants',
    },
    {
      value: 500,
      suffix: 'ms',
      label: 'Processing Time',
      sub: 'per webhook event',
    },
    {
      value: 100,
      suffix: '%',
      label: 'Fee Detection Accuracy',
      sub: 'Razorpay fee explained',
    },
    {
      value: 3,
      suffix: '-way',
      label: 'Reconciliation Depth',
      sub: 'Razorpay + Ledger + Bank',
    },
  ];

  return (
    <Section className="py-20 max-w-7xl mx-auto">
      <motion.div
        variants={scaleIn}
        className="rounded-2xl p-8 md:p-12"
        style={{
          background: `linear-gradient(135deg, ${C.indigo} 0%, ${C.indigoDark} 100%)`,
          boxShadow: `0 24px 64px rgba(92,71,245,0.3)`,
        }}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              custom={i}
              className="text-center"
            >
              <div
                className="text-3xl md:text-4xl font-bold mb-1"
                style={{ color: C.white }}
              >
                <CountUp target={s.value} suffix={s.suffix} />
              </div>
              <div
                className="text-sm font-semibold mb-1"
                style={{ color: 'rgba(255,255,255,0.9)' }}
              >
                {s.label}
              </div>
              <div
                className="text-xs"
                style={{ color: 'rgba(255,255,255,0.55)' }}
              >
                {s.sub}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════
// CTA SECTION
// ══════════════════════════════════════════════════════════════════════════
const CTASection = () => (
  <Section className="py-28 max-w-7xl mx-auto">
    <motion.div
      variants={scaleIn}
      className="rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
      style={{
        backgroundColor: C.dark,
        boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${C.indigo}25 0%, transparent 70%)`,
        }}
      />

      <motion.p
        variants={fadeIn}
        className="text-xs font-bold uppercase tracking-widest mb-5 relative z-10"
        style={{ color: C.indigo }}
      >
        Get Started Today
      </motion.p>

      <h2
        className="text-4xl md:text-5xl font-bold mb-5 relative z-10"
        style={{ color: C.white, letterSpacing: '-0.02em' }}
      >
        <AnimatedText text="Stop reconciling manually." delay={0.1} />
        <br />
        <AnimatedText text="Start reconciling automatically." delay={0.4} />
      </h2>

      <motion.p
        variants={fadeIn}
        custom={2}
        className="text-lg mb-10 max-w-lg mx-auto leading-relaxed relative z-10"
        style={{ color: 'rgba(255,255,255,0.55)' }}
      >
        Connect your Razorpay account and upload your first ledger in under 2
        minutes.
      </motion.p>

      <motion.button
        onClick={() => document.dispatchEvent(new CustomEvent('open-signup'))}
        variants={scaleIn}
        custom={3}
        whileHover={{
          backgroundColor: C.indigoDark,
          y: -2,
          boxShadow: '0 12px 36px rgba(92,71,245,0.5)',
        }}
        whileTap={{ scale: 0.97 }}
        className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-sm relative z-10"
        style={{
          backgroundColor: C.indigo,
          color: C.white,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Get Started <ArrowRight size={16} />
      </motion.button>
    </motion.div>
  </Section>
);

// ══════════════════════════════════════════════════════════════════════════
// FOOTER
// ══════════════════════════════════════════════════════════════════════════
const Footer = () => (
  <footer
    className="px-6 md:px-12 lg:px-24 py-10"
    style={{ borderTop: '1px solid rgba(0,0,0,0.07)' }}
  >
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: C.indigo }}
        >
          <GitMerge size={14} color={C.white} />
        </div>
        <span
          className="font-bold text-base tracking-tight"
          style={{ color: C.dark }}
        >
          Reconix
        </span>
      </div>

      {/* Links */}
      <div className="flex items-center gap-6">
        {['Features', 'How it Works', 'Match Status'].map((item) => (
          <button
            key={item}
            onClick={() =>
              scrollTo(
                item === 'How it Works'
                  ? 'how-it-works'
                  : item === 'Match Status'
                  ? 'match-status'
                  : item.toLowerCase()
              )
            }
            className="text-xs font-medium transition-colors duration-200"
            style={{
              color: C.faint,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = C.indigo)}
            onMouseLeave={(e) => (e.currentTarget.style.color = C.faint)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Copyright */}
      <p className="text-xs" style={{ color: C.faint }}>
        © {new Date().getFullYear()} Reconix. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Landing;
