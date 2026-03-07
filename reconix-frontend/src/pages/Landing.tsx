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
    transition: { duration: 0.6, delay: i * 0.1 },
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

// ─── Scroll to section helper ──────────────────────────────────────────────
const scrollTo = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ─── Reusable Section Wrapper ──────────────────────────────────────────────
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
  const inView = useInView(ref, { once: true, margin: '-80px' });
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

// ─── Counter Hook ──────────────────────────────────────────────────────────
const useCounter = (target: number, inView: boolean, duration = 2000) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);
  return count;
};

// ─── Floating particles background ────────────────────────────────────────
const FloatingParticles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(12)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute rounded-full"
        style={{
          width: Math.random() * 6 + 3,
          height: Math.random() * 6 + 3,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          backgroundColor: i % 3 === 0 ? '#5C47F5' : i % 3 === 1 ? '#2D9E6B' : '#C9962A',
          opacity: 0.15,
        }}
        animate={{
          y: [0, -30, 0],
          x: [0, Math.random() * 20 - 10, 0],
          opacity: [0.1, 0.25, 0.1],
        }}
        transition={{
          duration: 4 + Math.random() * 4,
          repeat: Infinity,
          delay: Math.random() * 4,
          ease: 'easeInOut',
        }}
      />
    ))}
  </div>
);

// ══════════════════════════════════════════════════════════════════════════════
// MAIN
// ══════════════════════════════════════════════════════════════════════════════

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useEffect(() => {
    const unsub = scrollY.on('change', (v) => setScrolled(v > 40));
    return () => unsub();
  }, [scrollY]);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: '#E9E9E9',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        color: '#0A0A0A',
        cursor: 'default',
      }}
    >
      <Navbar scrolled={scrolled} mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <HeroSection />
      <ProblemSection />
      <HowItWorksSection />
      <MatchStatusSection />
      <FeaturesSection />
      <StatsSection />
      <CTASection />
      <Footer />
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// NAVBAR
// ══════════════════════════════════════════════════════════════════════════════

const Navbar = ({
  scrolled, mobileMenuOpen, setMobileMenuOpen,
}: { scrolled: boolean; mobileMenuOpen: boolean; setMobileMenuOpen: (v: boolean) => void }) => (
  <motion.nav
    initial={{ y: -24, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    className="fixed top-0 left-0 right-0 z-50 transition-all duration-400"
    style={{
      backgroundColor: scrolled ? 'rgba(255,255,255,0.9)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(0,0,0,0.07)' : 'none',
      boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.06)' : 'none',
    }}
  >
    <div className="max-w-7xl mx-auto px-6 md:px-12 h-18 flex items-center justify-between" style={{ height: 72 }}>
      {/* Logo */}
      <motion.div
        className="flex items-center gap-2.5"
        whileHover={{ scale: 1.03 }}
        style={{ cursor: 'pointer' }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <motion.div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: '#5C47F5' }}
          whileHover={{ rotate: 10 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <GitMerge size={18} color="#fff" />
        </motion.div>
        <span className="font-bold text-xl" style={{ color: '#0A0A0A', letterSpacing: '-0.02em' }}>
          Reconix
        </span>
      </motion.div>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center gap-10">
        {[
          { label: 'Features', id: 'features' },
          { label: 'How it Works', id: 'how-it-works' },
          { label: 'Match Status', id: 'match-status' },
        ].map((item) => (
          <motion.button
            key={item.label}
            onClick={() => scrollTo(item.id)}
            className="text-sm font-semibold transition-colors duration-200 bg-transparent border-0 outline-none relative group"
            style={{ color: '#444444', cursor: 'pointer' }}
            whileHover={{ color: '#5C47F5' }}
          >
            {item.label}
            <motion.div
              className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
              style={{ backgroundColor: '#5C47F5', scaleX: 0, originX: 0 }}
              whileHover={{ scaleX: 1 }}
              transition={{ duration: 0.25 }}
            />
          </motion.button>
        ))}
      </div>

      {/* CTA Buttons */}
      <div className="hidden md:flex items-center gap-3">
        <motion.button
          className="text-sm font-semibold px-5 py-2.5 rounded-xl transition-all duration-200"
          style={{ color: '#0A0A0A', cursor: 'pointer', background: 'transparent', border: '1.5px solid rgba(0,0,0,0.12)' }}
          whileHover={{ borderColor: '#5C47F5', color: '#5C47F5', backgroundColor: 'rgba(92,71,245,0.05)' }}
          whileTap={{ scale: 0.97 }}
          onClick={() => alert('Login coming soon!')}
        >
          Log in
        </motion.button>
        <motion.button
          className="text-sm font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2"
          style={{ backgroundColor: '#5C47F5', color: '#fff', cursor: 'pointer', border: 'none', boxShadow: '0 4px 14px rgba(92,71,245,0.35)' }}
          whileHover={{ backgroundColor: '#4835d4', scale: 1.03, boxShadow: '0 6px 20px rgba(92,71,245,0.45)' }}
          whileTap={{ scale: 0.97 }}
          onClick={() => scrollTo('cta')}
        >
          Get Started <ArrowRight size={14} />
        </motion.button>
      </div>

      {/* Mobile Menu Button */}
      <motion.button
        className="md:hidden p-2 rounded-lg"
        style={{ cursor: 'pointer', background: 'transparent', border: 'none' }}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        whileTap={{ scale: 0.93 }}
      >
        <AnimatePresence mode="wait">
          {mobileMenuOpen
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X size={22} /></motion.div>
            : <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Menu size={22} /></motion.div>
          }
        </AnimatePresence>
      </motion.button>
    </div>

    {/* Mobile Menu */}
    <AnimatePresence>
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="md:hidden px-6 pb-5 flex flex-col gap-2"
          style={{ backgroundColor: 'rgba(255,255,255,0.97)', borderBottom: '1px solid rgba(0,0,0,0.07)' }}
        >
          {[
            { label: 'Features', id: 'features' },
            { label: 'How it Works', id: 'how-it-works' },
            { label: 'Match Status', id: 'match-status' },
          ].map((item, i) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => { scrollTo(item.id); setMobileMenuOpen(false); }}
              className="text-sm font-semibold py-3 text-left border-0 bg-transparent"
              style={{ color: '#444', cursor: 'pointer', borderBottom: '1px solid rgba(0,0,0,0.06)' }}
            >
              {item.label}
            </motion.button>
          ))}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="text-sm font-semibold px-4 py-3 rounded-xl w-full mt-2"
            style={{ backgroundColor: '#5C47F5', color: '#fff', cursor: 'pointer', border: 'none' }}
            onClick={() => { scrollTo('cta'); setMobileMenuOpen(false); }}
          >
            Get Started — It's Free
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.nav>
);

// ══════════════════════════════════════════════════════════════════════════════
// HERO SECTION
// ══════════════════════════════════════════════════════════════════════════════

const HeroSection = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 80]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section className="pt-36 pb-24 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto relative overflow-hidden">
      <FloatingParticles />

      {/* Badge */}
      <motion.div
        variants={fadeUp} initial="hidden" animate="visible" custom={0}
        className="flex justify-center mb-8"
      >
        <motion.span
          className="text-sm font-semibold px-5 py-2 rounded-full flex items-center gap-2"
          style={{
            backgroundColor: 'rgba(92,71,245,0.1)',
            color: '#5C47F5',
            border: '1px solid rgba(92,71,245,0.22)',
          }}
          whileHover={{ scale: 1.04, backgroundColor: 'rgba(92,71,245,0.15)' }}
        >
          <motion.span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: '#5C47F5' }}
            animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          Built for Razorpay Merchants in India
        </motion.span>
      </motion.div>

      {/* Headline */}
      <motion.div style={{ y, opacity }} className="text-center mb-8">
        {['Reconcile Payments.', 'Automatically.'].map((line, i) => (
          <motion.h1
            key={line}
            variants={fadeUp} initial="hidden" animate="visible" custom={i + 1}
            className="font-bold leading-tight"
            style={{ color: '#0A0A0A', fontSize: 'clamp(3rem, 8vw, 6rem)', letterSpacing: '-0.03em', lineHeight: 1.08 }}
          >
            {i === 1
              ? <span style={{ color: '#5C47F5' }}>{line}</span>
              : line}
          </motion.h1>
        ))}
      </motion.div>

      {/* Subtext */}
      <motion.p
        variants={fadeUp} initial="hidden" animate="visible" custom={3}
        className="text-center max-w-2xl mx-auto mb-12"
        style={{ color: '#666666', lineHeight: 1.85, fontSize: 'clamp(1rem, 2vw, 1.2rem)', fontWeight: 300 }}
      >
        Reconix automatically matches every Razorpay webhook against your merchant
        ledger and bank statement in real-time — eliminating manual reconciliation forever.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        variants={fadeUp} initial="hidden" animate="visible" custom={4}
        className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6"
      >
        <motion.button
          className="flex items-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-base"
          style={{ backgroundColor: '#5C47F5', color: '#fff', cursor: 'pointer', border: 'none', boxShadow: '0 6px 24px rgba(92,71,245,0.38)', fontSize: '1rem' }}
          whileHover={{ backgroundColor: '#4835d4', scale: 1.04, boxShadow: '0 10px 32px rgba(92,71,245,0.48)', y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => scrollTo('cta')}
        >
          Get Started Free <ArrowRight size={18} />
        </motion.button>
        <motion.button
          className="flex items-center gap-2.5 px-8 py-4 rounded-2xl font-semibold text-base"
          style={{
            backgroundColor: '#ffffff', color: '#0A0A0A',
            border: '1.5px solid rgba(0,0,0,0.12)', cursor: 'pointer', fontSize: '1rem',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}
          whileHover={{ borderColor: '#5C47F5', color: '#5C47F5', scale: 1.03, backgroundColor: 'rgba(92,71,245,0.03)', y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => scrollTo('how-it-works')}
        >
          See How It Works <ChevronDown size={18} />
        </motion.button>
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}
        className="flex justify-center mb-16"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ color: '#aaa', cursor: 'pointer' }}
          onClick={() => scrollTo('problem')}
        >
          <ChevronDown size={22} />
        </motion.div>
      </motion.div>

      {/* 3-Way Visual */}
      <ReconciliationVisual />
    </section>
  );
};

// ─── 3-Way Reconciliation Visual ──────────────────────────────────────────

const ReconciliationVisual = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  const sources = [
    {
      label: 'Razorpay', icon: '⚡', color: '#5C47F5',
      bg: 'rgba(92,71,245,0.06)', border: 'rgba(92,71,245,0.18)',
      rows: [
        { id: 'pay_ABC123', amount: '₹4,882.00', status: 'captured' },
        { id: 'pay_DEF456', amount: '₹9,764.00', status: 'captured' },
        { id: 'pay_GHI789', amount: '₹2,441.00', status: 'failed' },
      ],
    },
    {
      label: 'Merchant Ledger', icon: '📒', color: '#2D9E6B',
      bg: 'rgba(45,158,107,0.06)', border: 'rgba(45,158,107,0.18)',
      rows: [
        { id: 'ORD-2026-001', amount: '₹5,000.00', status: 'expected' },
        { id: 'ORD-2026-002', amount: '₹10,000.00', status: 'expected' },
        { id: 'ORD-2026-003', amount: '₹2,500.00', status: 'expected' },
      ],
    },
    {
      label: 'Bank Statement', icon: '🏦', color: '#C9962A',
      bg: 'rgba(201,150,42,0.06)', border: 'rgba(201,150,42,0.18)',
      rows: [
        { id: 'UTR-987654321', amount: '₹4,882.00', status: 'credited' },
        { id: 'UTR-987654322', amount: '₹9,764.00', status: 'credited' },
        { id: 'UTR-987654323', amount: '—', status: 'missing' },
      ],
    },
  ];

  const results = [
    { label: 'Matched', color: '#2D9E6B', bg: 'rgba(45,158,107,0.1)', icon: '✅' },
    { label: 'Matched', color: '#2D9E6B', bg: 'rgba(45,158,107,0.1)', icon: '✅' },
    { label: 'Mismatch', color: '#F25C2B', bg: 'rgba(242,92,43,0.1)', icon: '❌' },
  ];

  return (
    <motion.div
      ref={ref}
      variants={scaleIn} initial="hidden" animate={inView ? 'visible' : 'hidden'} custom={0}
      className="relative w-full max-w-6xl mx-auto"
    >
      <div
        className="rounded-3xl p-7 md:p-10"
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid rgba(0,0,0,0.07)',
          boxShadow: '0 12px 60px rgba(0,0,0,0.09)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <motion.div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: '#2D9E6B' }}
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="text-sm font-bold tracking-widest" style={{ color: '#666', letterSpacing: '0.1em' }}>
              LIVE RECONCILIATION ENGINE
            </span>
          </div>
          <motion.span
            className="text-sm font-semibold px-4 py-1.5 rounded-full"
            style={{ backgroundColor: 'rgba(45,158,107,0.1)', color: '#2D9E6B' }}
            animate={{ opacity: [1, 0.7, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            3 payments processed
          </motion.span>
        </div>

        {/* 3 Source Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {sources.map((source, si) => (
            <motion.div
              key={source.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: si * 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl p-5"
              style={{ backgroundColor: source.bg, border: `1px solid ${source.border}` }}
            >
              <div className="flex items-center gap-2.5 mb-5">
                <span className="text-xl">{source.icon}</span>
                <span className="text-xs font-bold uppercase tracking-wide" style={{ color: source.color }}>
                  {source.label}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {source.rows.map((row, ri) => (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, x: -15 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.45, delay: si * 0.15 + ri * 0.1 + 0.3 }}
                    className="rounded-xl p-3"
                    style={{ backgroundColor: '#ffffff', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}
                    whileHover={{ scale: 1.02, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                  >
                    <div className="text-xs mb-1.5 truncate"
                      style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#888', fontWeight: 500 }}>
                      {row.id}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold"
                        style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#0A0A0A' }}>
                        {row.amount}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: source.bg, color: source.color }}>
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
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(0,0,0,0.08)' }} />
          <span className="text-xs font-bold px-3 tracking-widest" style={{ color: '#999', letterSpacing: '0.1em' }}>
            RECONIX MATCH RESULTS
          </span>
          <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(0,0,0,0.08)' }} />
        </div>

        {/* Result Badges */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {results.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.6 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl p-4 flex items-center justify-center gap-2.5"
              style={{ backgroundColor: r.bg, border: `1.5px solid ${r.color}22` }}
              whileHover={{ scale: 1.04 }}
            >
              <span className="text-lg">{r.icon}</span>
              <span className="text-sm font-bold" style={{ color: r.color }}>{r.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Fee Row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 1.1 }}
          className="rounded-xl p-4 flex flex-wrap items-center gap-2"
          style={{ backgroundColor: 'rgba(92,71,245,0.05)', border: '1px solid rgba(92,71,245,0.12)' }}
        >
          <span className="text-sm font-medium" style={{ color: '#666' }}>Fee breakdown on ORD-2026-001:</span>
          {[
            { val: '₹5,000 gross', color: '#0A0A0A' },
            { val: '→', color: '#ccc' },
            { val: '- ₹100 fee', color: '#F25C2B' },
            { val: '→', color: '#ccc' },
            { val: '- ₹18 GST', color: '#F25C2B' },
            { val: '→', color: '#ccc' },
            { val: '₹4,882 net ✓', color: '#2D9E6B' },
          ].map((item, i) => (
            <span key={i} className="text-sm font-semibold"
              style={{ fontFamily: "'IBM Plex Mono', monospace", color: item.color, fontWeight: i === 6 ? 700 : 500 }}>
              {item.val}
            </span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// PROBLEM SECTION
// ══════════════════════════════════════════════════════════════════════════════

const ProblemSection = () => {
  const problems = [
    { icon: '⏱', stat: '10+ hrs/week', title: 'Wasted on Manual Matching', desc: 'Finance teams spend entire days cross-checking Razorpay exports against Excel ledgers — every single week.' },
    { icon: '₹', stat: '₹50,000+/year', title: 'Lost to Undetected Errors', desc: 'Fee miscalculations and duplicate entries slip through manual checks, silently draining your revenue.' },
    { icon: '👁', stat: 'Zero visibility', title: 'Mismatches Found Too Late', desc: 'Discrepancies discovered weeks after they occur — when fixing them is expensive and stressful.' },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="problem">
      <motion.p variants={fadeUp} custom={0}
        className="text-center font-bold uppercase tracking-widest mb-5"
        style={{ color: '#F25C2B', fontSize: '0.85rem', letterSpacing: '0.14em' }}>
        The Problem
      </motion.p>
      <motion.h2 variants={fadeUp} custom={1}
        className="font-bold text-center mb-5"
        style={{ color: '#0A0A0A', fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        Manual reconciliation is broken.
      </motion.h2>
      <motion.p variants={fadeUp} custom={2}
        className="text-center mb-20 max-w-xl mx-auto"
        style={{ color: '#666', fontSize: '1.1rem', fontWeight: 300, lineHeight: 1.8 }}>
        Every Razorpay merchant faces the same painful reality.
      </motion.p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {problems.map((p, i) => (
          <motion.div
            key={p.title}
            variants={slideLeft} custom={i}
            className="rounded-2xl p-8"
            style={{ backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 20px rgba(0,0,0,0.05)' }}
            whileHover={{ y: -6, boxShadow: '0 16px 48px rgba(0,0,0,0.1)', borderColor: 'rgba(242,92,43,0.2)' }}
          >
            <motion.div
              className="text-4xl mb-5"
              whileHover={{ scale: 1.2, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >{p.icon}</motion.div>
            <div className="text-3xl font-bold mb-3"
              style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#F25C2B' }}>
              {p.stat}
            </div>
            <div className="text-lg font-bold mb-3" style={{ color: '#0A0A0A' }}>{p.title}</div>
            <p className="leading-relaxed" style={{ color: '#666', fontSize: '0.95rem', fontWeight: 300 }}>{p.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// HOW IT WORKS
// ══════════════════════════════════════════════════════════════════════════════

const HowItWorksSection = () => {
  const steps = [
    { step: '01', title: 'Razorpay sends a webhook', desc: 'Every payment event — captured, failed, refunded — is instantly sent to your Reconix endpoint.', detail: 'POST /webhooks/razorpay', color: '#5C47F5' },
    { step: '02', title: 'Reconix matches it', desc: 'Our engine compares the webhook against your uploaded ledger — checking Order ID, amount, fees, and GST.', detail: 'Matching engine < 500ms', color: '#2D9E6B' },
    { step: '03', title: 'You see the result instantly', desc: 'Every payment gets a match status on your dashboard — no waiting, no spreadsheets, no manual effort.', detail: 'Dashboard updates in real-time', color: '#C9962A' },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="how-it-works">
      <motion.p variants={fadeUp} custom={0}
        className="text-center font-bold uppercase tracking-widest mb-5"
        style={{ color: '#5C47F5', fontSize: '0.85rem', letterSpacing: '0.14em' }}>
        How It Works
      </motion.p>
      <motion.h2 variants={fadeUp} custom={1}
        className="font-bold text-center mb-5"
        style={{ color: '#0A0A0A', fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        From webhook to reconciled<br />in milliseconds.
      </motion.h2>
      <motion.p variants={fadeUp} custom={2}
        className="text-center mb-20 max-w-xl mx-auto"
        style={{ color: '#666', fontSize: '1.1rem', fontWeight: 300, lineHeight: 1.8 }}>
        Three steps. Fully automatic. Zero manual work.
      </motion.p>

      <div className="relative">
        {/* Animated connector line */}
        <div className="hidden md:block absolute top-12 left-0 right-0 h-px" style={{ backgroundColor: 'rgba(0,0,0,0.07)', zIndex: 0 }} />
        <motion.div
          className="hidden md:block absolute top-12 left-0 h-px"
          style={{ backgroundColor: '#5C47F5', zIndex: 1, opacity: 0.4 }}
          initial={{ width: '0%' }}
          whileInView={{ width: '100%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 0.5, ease: 'easeInOut' }}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          {steps.map((s, i) => (
            <motion.div key={s.step} variants={fadeUp} custom={i + 1}>
              <div className="flex justify-center mb-7">
                <motion.div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-base font-bold"
                  style={{ backgroundColor: s.color, color: '#fff', fontFamily: "'IBM Plex Mono', monospace", boxShadow: `0 6px 20px ${s.color}44` }}
                  whileHover={{ scale: 1.12, boxShadow: `0 10px 30px ${s.color}55` }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {s.step}
                </motion.div>
              </div>
              <motion.div
                className="rounded-2xl p-7 text-center"
                style={{ backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 20px rgba(0,0,0,0.05)' }}
                whileHover={{ y: -6, boxShadow: `0 16px 48px ${s.color}18`, borderColor: `${s.color}30` }}
              >
                <h3 className="text-xl font-bold mb-3" style={{ color: '#0A0A0A' }}>{s.title}</h3>
                <p className="leading-relaxed mb-5" style={{ color: '#666', fontSize: '0.95rem', fontWeight: 300 }}>{s.desc}</p>
                <motion.span
                  className="inline-block text-sm font-semibold px-4 py-2 rounded-full"
                  style={{ backgroundColor: `${s.color}12`, color: s.color, fontFamily: "'IBM Plex Mono', monospace" }}
                  whileHover={{ backgroundColor: `${s.color}22`, scale: 1.04 }}
                >
                  {s.detail}
                </motion.span>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// MATCH STATUS SECTION
// ══════════════════════════════════════════════════════════════════════════════

const MatchStatusSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [hovered, setHovered] = useState<number | null>(null);

  const statuses = [
    { icon: <CheckCircle2 size={22} />, label: 'Matched', desc: 'Payment reconciled perfectly against ledger and bank.', color: '#2D9E6B', bg: 'rgba(45,158,107,0.08)', amount: '₹4,882.00', id: 'pay_ABC123XYZ' },
    { icon: <AlertTriangle size={22} />, label: 'Partial', desc: 'Match with explainable difference — gateway fee detected.', color: '#C9962A', bg: 'rgba(201,150,42,0.08)', amount: '₹4,882.00', id: 'pay_DEF456UVW' },
    { icon: <XCircle size={22} />, label: 'Mismatch', desc: 'Unresolvable discrepancy — needs your review.', color: '#F25C2B', bg: 'rgba(242,92,43,0.08)', amount: '₹4,500.00', id: 'pay_GHI789RST' },
    { icon: <Circle size={22} />, label: 'Unmatched', desc: 'No corresponding ledger entry found for this payment.', color: '#0891B2', bg: 'rgba(8,145,178,0.08)', amount: '₹2,441.00', id: 'pay_JKL012MNO' },
    { icon: <GitMerge size={22} />, label: 'Manually Matched', desc: 'Human override applied — action logged in audit trail.', color: '#5C47F5', bg: 'rgba(92,71,245,0.08)', amount: '₹9,764.00', id: 'pay_PQR345STU' },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="match-status">
      <motion.p variants={fadeUp} custom={0}
        className="text-center font-bold uppercase tracking-widest mb-5"
        style={{ color: '#2D9E6B', fontSize: '0.85rem', letterSpacing: '0.14em' }}>
        Match Intelligence
      </motion.p>
      <motion.h2 variants={fadeUp} custom={1}
        className="font-bold text-center mb-5"
        style={{ color: '#0A0A0A', fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        Every payment. Fully explained.
      </motion.h2>
      <motion.p variants={fadeUp} custom={2}
        className="text-center mb-16 max-w-xl mx-auto"
        style={{ color: '#666', fontSize: '1.1rem', fontWeight: 300, lineHeight: 1.8 }}>
        Reconix gives every payment a match status — so nothing ever goes unexplained.
      </motion.p>

      <motion.div ref={ref} className="max-w-3xl mx-auto flex flex-col gap-4">
        {statuses.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: i * 0.13, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl p-5 flex items-center gap-5"
            style={{
              backgroundColor: hovered === i ? '#fff' : '#fff',
              border: `1.5px solid ${hovered === i ? s.color + '40' : s.color + '18'}`,
              boxShadow: hovered === i ? `0 8px 32px ${s.color}18` : '0 2px 12px rgba(0,0,0,0.04)',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            whileHover={{ x: 6 }}
          >
            <motion.div
              className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: s.bg, color: s.color }}
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {s.icon}
            </motion.div>
            <div className="flex-1 min-w-0">
              <div className="text-base font-bold mb-1" style={{ color: s.color }}>{s.label}</div>
              <div style={{ color: '#666', fontSize: '0.9rem' }}>{s.desc}</div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-base font-semibold" style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#0A0A0A' }}>{s.amount}</div>
              <div className="text-xs mt-1" style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#999' }}>{s.id}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// FEATURES SECTION
// ══════════════════════════════════════════════════════════════════════════════

const FeaturesSection = () => {
  const features = [
    { icon: <Zap size={22} />, title: 'Real-time Matching', desc: 'Every webhook triggers instant matching against your ledger. Results in under 500ms.', color: '#5C47F5' },
    { icon: <BarChart3 size={22} />, title: 'Dashboard Analytics', desc: 'Visual breakdown of match rates, payment volumes, and discrepancy trends over time.', color: '#2D9E6B' },
    { icon: <Upload size={22} />, title: 'CSV Ledger Upload', desc: 'Upload your merchant ledger CSV and Reconix maps every entry automatically.', color: '#5C47F5' },
    { icon: <FileText size={22} />, title: 'PDF & CSV Reports', desc: 'Generate audit-ready reconciliation reports for any date range in one click.', color: '#2D9E6B' },
    { icon: <Bell size={22} />, title: 'Mismatch Alerts', desc: 'Instant notifications when a payment cannot be reconciled — catch issues immediately.', color: '#5C47F5' },
    { icon: <Building2 size={22} />, title: 'Bank UTR Matching', desc: 'Upload bank statements and match settlements via UTR numbers for 3-way verification.', color: '#2D9E6B' },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto" id="features">
      <motion.p variants={fadeUp} custom={0}
        className="text-center font-bold uppercase tracking-widest mb-5"
        style={{ color: '#5C47F5', fontSize: '0.85rem', letterSpacing: '0.14em' }}>
        Features
      </motion.p>
      <motion.h2 variants={fadeUp} custom={1}
        className="font-bold text-center mb-5"
        style={{ color: '#0A0A0A', fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        Everything you need.<br />Nothing you don't.
      </motion.h2>
      <motion.p variants={fadeUp} custom={2}
        className="text-center mb-20 max-w-xl mx-auto"
        style={{ color: '#666', fontSize: '1.1rem', fontWeight: 300, lineHeight: 1.8 }}>
        Built specifically for Razorpay merchants who are done with manual reconciliation.
      </motion.p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            variants={i % 2 === 0 ? slideLeft : slideRight}
            custom={Math.floor(i / 2)}
            className="rounded-2xl p-7 group"
            style={{ backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 16px rgba(0,0,0,0.04)', cursor: 'default' }}
            whileHover={{ y: -8, boxShadow: `0 20px 48px ${f.color}18`, borderColor: `${f.color}30` }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            <motion.div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
              style={{ backgroundColor: `${f.color}12`, color: f.color }}
              whileHover={{ scale: 1.15, rotate: 8, backgroundColor: `${f.color}20` }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {f.icon}
            </motion.div>
            <h3 className="text-lg font-bold mb-3" style={{ color: '#0A0A0A' }}>{f.title}</h3>
            <p className="leading-relaxed" style={{ color: '#666', fontSize: '0.93rem', fontWeight: 300 }}>{f.desc}</p>
            <motion.div
              className="mt-4 flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: f.color, opacity: 0 }}
              whileHover={{ opacity: 1 }}
            >
              Learn more <ArrowRight size={14} />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// STATS SECTION
// ══════════════════════════════════════════════════════════════════════════════

const StatsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  const matchRate = useCounter(98, inView);
  const latency = useCounter(500, inView);
  const accuracy = useCounter(100, inView);

  const stats = [
    { value: `${matchRate}%`, label: 'Average Match Rate', sub: 'across all merchants', color: '#5C47F5' },
    { value: `${latency}ms`, label: 'Processing Time', sub: 'per webhook event', color: '#2D9E6B' },
    { value: `${accuracy}%`, label: 'Fee Detection Accuracy', sub: 'Razorpay fee explained', color: '#C9962A' },
    { value: '3-way', label: 'Reconciliation Depth', sub: 'Razorpay + Ledger + Bank', color: '#0891B2' },
  ];

  return (
    <Section className="py-28 max-w-7xl mx-auto">
      <motion.div
        ref={ref}
        className="rounded-3xl p-12 md:p-20 relative overflow-hidden"
        style={{ backgroundColor: '#ffffff', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 8px 48px rgba(0,0,0,0.07)' }}
        variants={scaleIn} custom={0}
      >
        {/* Subtle bg gradient */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(92,71,245,0.04) 0%, transparent 70%)'
        }} />

        <motion.h2 variants={fadeUp} custom={1}
          className="font-bold text-center mb-16"
          style={{ color: '#0A0A0A', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', letterSpacing: '-0.02em' }}>
          Built for accuracy. Proven in production.
        </motion.h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              variants={fadeUp} custom={i + 1}
              className="text-center"
              whileHover={{ y: -4 }}
            >
              <motion.div
                className="text-5xl md:text-6xl font-bold mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace", color: s.color }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={inView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                {s.value}
              </motion.div>
              <div className="text-base font-semibold mb-1.5" style={{ color: '#0A0A0A' }}>{s.label}</div>
              <div className="text-sm" style={{ color: '#999' }}>{s.sub}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Section>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// CTA SECTION
// ══════════════════════════════════════════════════════════════════════════════

const CTASection = () => (
  <Section className="py-28 max-w-7xl mx-auto" id="cta">
    <motion.div
      variants={scaleIn} custom={0}
      className="rounded-3xl p-14 md:p-24 text-center relative overflow-hidden"
      style={{ backgroundColor: '#0A0A0A' }}
    >
      {/* Animated glow blobs */}
      <motion.div
        className="absolute top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(92,71,245,0.18) 0%, transparent 70%)', filter: 'blur(40px)' }}
        animate={{ x: [-20, 20, -20], y: [-10, 10, -10] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(45,158,107,0.15) 0%, transparent 70%)', filter: 'blur(40px)' }}
        animate={{ x: [20, -20, 20], y: [10, -10, 10] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        variants={fadeUp} custom={0}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-sm font-semibold"
        style={{ backgroundColor: 'rgba(92,71,245,0.2)', color: '#a08fff', border: '1px solid rgba(92,71,245,0.3)' }}
      >
        <motion.span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#5C47F5' }}
          animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        No credit card required
      </motion.div>

      <motion.h2 variants={fadeUp} custom={1}
        className="font-bold mb-5"
        style={{ color: '#ffffff', fontSize: 'clamp(2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        Stop reconciling manually.
      </motion.h2>
      <motion.p variants={fadeUp} custom={2}
        className="mb-12 max-w-lg mx-auto"
        style={{ color: '#888', fontSize: '1.15rem', fontWeight: 300, lineHeight: 1.8 }}>
        Connect your Razorpay account and upload your first ledger in under 2 minutes.
      </motion.p>

      <motion.div variants={fadeUp} custom={3} className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <motion.button
          className="inline-flex items-center gap-2.5 px-10 py-4 rounded-2xl font-bold text-base"
          style={{ backgroundColor: '#5C47F5', color: '#fff', cursor: 'pointer', border: 'none', fontSize: '1rem', boxShadow: '0 6px 28px rgba(92,71,245,0.45)' }}
          whileHover={{ backgroundColor: '#4835d4', scale: 1.05, boxShadow: '0 12px 40px rgba(92,71,245,0.55)', y: -3 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => alert('Signup coming soon!')}
        >
          Get Started — It's Free <ArrowRight size={18} />
        </motion.button>
        <motion.button
          className="inline-flex items-center gap-2.5 px-10 py-4 rounded-2xl font-semibold text-base"
          style={{ backgroundColor: 'transparent', color: '#aaa', border: '1.5px solid rgba(255,255,255,0.15)', cursor: 'pointer', fontSize: '1rem' }}
          whileHover={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', backgroundColor: 'rgba(255,255,255,0.06)', y: -3 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => scrollTo('how-it-works')}
        >
          See How It Works
        </motion.button>
      </motion.div>
    </motion.div>
  </Section>
);

// ══════════════════════════════════════════════════════════════════════════════
// FOOTER
// ══════════════════════════════════════════════════════════════════════════════

const Footer = () => (
  <footer className="px-6 md:px-12 lg:px-24 py-14 max-w-7xl mx-auto">
    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
      <motion.div
        className="flex items-center gap-2.5"
        whileHover={{ scale: 1.03 }}
        style={{ cursor: 'pointer' }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#5C47F5' }}>
          <GitMerge size={15} color="#fff" />
        </div>
        <span className="font-bold text-lg" style={{ color: '#0A0A0A', letterSpacing: '-0.02em' }}>Reconix</span>
      </motion.div>

      <div className="flex items-center gap-8">
        {[
          { label: 'Product', id: 'features' },
          { label: 'How it Works', id: 'how-it-works' },
          { label: 'Docs', id: null },
          { label: 'Privacy', id: null },
          { label: 'Terms', id: null },
        ].map((link) => (
          <motion.button
            key={link.label}
            className="text-sm bg-transparent border-0 outline-none"
            style={{ color: '#666', cursor: 'pointer' }}
            whileHover={{ color: '#5C47F5' }}
            onClick={() => link.id ? scrollTo(link.id) : undefined}
          >
            {link.label}
          </motion.button>
        ))}
      </div>

      <p className="text-sm" style={{ color: '#999' }}>© 2026 Reconix. All rights reserved.</p>
    </div>
  </footer>
);

export default Landing;