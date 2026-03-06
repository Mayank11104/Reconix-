import { useState, useEffect } from "react";

export default function App() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#E9E9E9",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;1,300&family=Syne:wght@800&display=swap');
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        .line { animation: fadeUp 0.8s ease forwards; opacity: 0; }
        .l1   { animation-delay: 0.1s; }
        .l2   { animation-delay: 0.35s; }
        .l3   { animation-delay: 0.6s; }
        .cursor {
          display: inline-block;
          width: 3px;
          height: 1em;
          background: #0a0a0a;
          margin-left: 6px;
          vertical-align: middle;
          animation: blink 1s step-start infinite;
        }
      `}</style>

      {visible && (
        <div style={{ textAlign: "center" }}>

          {/* Brand */}
          <p className="line l1" style={{
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 300,
            fontSize: "13px",
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#0a0a0a",
            opacity: 0.45,
            marginBottom: "32px",
          }}>
            RECONIX
          </p>

          {/* Headline */}
          <h1 className="line l2" style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: "clamp(52px, 10vw, 112px)",
            color: "#0a0a0a",
            lineHeight: 0.95,
            letterSpacing: "-0.03em",
            margin: 0,
          }}>
            Coming<br />Soon<span className="cursor" />
          </h1>

          {/* Subline */}
          <p className="line l3" style={{
            fontFamily: "'DM Sans', sans-serif",
            fontStyle: "italic",
            fontWeight: 300,
            fontSize: "clamp(14px, 2vw, 17px)",
            color: "#0a0a0a",
            opacity: 0.5,
            marginTop: "28px",
            letterSpacing: "0.01em",
          }}>
            Payments reconciled. Automatically.
          </p>

        </div>
      )}
    </div>
  );
}