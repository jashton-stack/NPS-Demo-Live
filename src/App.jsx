import { useState, useEffect, useRef, useCallback } from "react";

/* ── colour tokens ── White base / True Red / Black accents ── */
const C = {
  bg: "#ffffff",
  bgCard: "#f7f7f7",
  bgCardHover: "#efefef",
  accent: "#CC0000",
  accentDim: "rgba(204,0,0,.07)",
  accentDark: "#990000",
  text: "#1a1a1a",
  textMuted: "#5a5a5a",
  white: "#ffffff",
  black: "#000000",
  border: "rgba(0,0,0,.08)",
  borderDark: "rgba(0,0,0,.12)",
};

/* ── intersection-observer hook ── */
function useInView(options = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.unobserve(el); } },
      { threshold: 0.15, ...options }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

/* ── animated wrapper ── */
function Reveal({ children, delay = 0, direction = "up", style = {} }) {
  const [ref, inView] = useInView();
  const transforms = { up: "translateY(48px)", down: "translateY(-48px)", left: "translateX(48px)", right: "translateX(-48px)", none: "none" };
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? "none" : transforms[direction],
      transition: `opacity 0.7s cubic-bezier(.16,1,.3,1) ${delay}s, transform 0.7s cubic-bezier(.16,1,.3,1) ${delay}s`,
      ...style,
    }}>{children}</div>
  );
}

/* ── counter animation ── */
function AnimatedCounter({ end, suffix = "", label }) {
  const [ref, inView] = useInView();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame;
    const dur = 2000, start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, end]);
  return (
    <div ref={ref} style={{ textAlign: "center" }}>
      <div style={{ fontSize: "3rem", fontWeight: 800, fontFamily: "'Oswald', sans-serif", color: C.accent, lineHeight: 1 }}>{count}{suffix}</div>
      <div style={{ fontSize: ".85rem", color: C.textMuted, marginTop: 8, letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

/* ── typed text effect ── */
function TypedText({ text, speed = 40 }) {
  const [displayed, setDisplayed] = useState("");
  const [ref, inView] = useInView();
  useEffect(() => {
    if (!inView) return;
    let i = 0;
    const iv = setInterval(() => { i++; setDisplayed(text.slice(0, i)); if (i >= text.length) clearInterval(iv); }, speed);
    return () => clearInterval(iv);
  }, [inView, text, speed]);
  return <span ref={ref}>{displayed}<span style={{ opacity: displayed.length < text.length ? 1 : 0, transition: "opacity .3s", color: C.accent }}>|</span></span>;
}

/* ── icon components ── */
const Icons = {
  Sweeping: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h4l4-12L7 5 3 21z" /><path d="M14 5l3 4 4 12h-4L14 5z" /><line x1="7" y1="5" x2="14" y2="5" /><line x1="3" y1="21" x2="21" y2="21" />
    </svg>
  ),
  Asphalt: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" /><line x1="12" y1="4" x2="12" y2="8" /><line x1="12" y1="11" x2="12" y2="15" /><line x1="12" y1="18" x2="12" y2="20" />
    </svg>
  ),
  Sealing: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Densifier: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="1" /><path d="M4 12h16" /><path d="M12 4v16" /><circle cx="8" cy="8" r="1" fill={C.accent} /><circle cx="16" cy="16" r="1" fill={C.accent} />
    </svg>
  ),
  Maintenance: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  Phone: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
    </svg>
  ),
  Mail: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  Location: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Menu: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>,
  Close: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  Star: () => <svg width="18" height="18" viewBox="0 0 24 24" fill={C.accent} stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
  ArrowRight: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>,
  Check: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
};

/* ── services data ── */
const services = [
  { id: "sweeping", title: "Street & Parking Lot Sweeping", icon: Icons.Sweeping,
    short: "Full-service mechanical and vacuum sweeping for commercial properties, municipalities, and construction sites.",
    details: ["Broom trucks & regenerative air sweepers", "Parking lots, streets, & construction sites", "Recurring scheduled & one-time service", "Post-event & seasonal cleanup", "Low-clearance garage capable"] },
  { id: "asphalt", title: "Asphalt Preparation", icon: Icons.Asphalt,
    short: "Professional sweeping to prep surfaces for seal coating and striping — ensuring maximum adhesion and durability.",
    details: ["Pre-seal coat surface preparation", "Pre-striping debris removal", "Even surface for uniform coating", "Extends pavement lifespan", "Improves curb appeal & line visibility"] },
  { id: "sealing", title: "Concrete Sealing", icon: Icons.Sealing,
    short: "Commercial-grade sealants to protect driveways, sidewalks, patios, and warehouse floors from Nebraska's harsh climate.",
    details: ["Freeze-thaw & salt damage prevention", "Moisture & stain resistance", "UV & chemical protection", "Driveways, patios, pool decks, garages", "Commercial entrances & warehouse floors"] },
  { id: "densifiers", title: "Concrete Densifiers", icon: Icons.Densifier,
    short: "Lithium and sodium silicate solutions that chemically harden concrete from the inside out — permanent results.",
    details: ["Ashford Formula & RetroPlate certified", "Dust-proofing & pore filling", "Ideal for warehouses & high-traffic areas", "Polished concrete preparation", "Permanent chemical reaction"] },
  { id: "maintenance", title: "Parking Lot Maintenance", icon: Icons.Maintenance,
    short: "Comprehensive recurring maintenance plans to keep your lot clean, safe, and making a great first impression year-round.",
    details: ["Custom recurring schedules", "Debris, leaves, sand & gravel removal", "Post-event grounds restoration", "Stormwater drain clearing", "Detailed service reporting"] },
];

const testimonials = [
  { text: "I honestly received the best service I could have asked for. They were super professional to deal with; they met all my needs and helped me a lot.", author: "Property Manager, Omaha" },
  { text: "The entire experience was so easy and friendly, and the price was very reasonable. I don't know what I would have done without them.", author: "Business Owner, Lincoln" },
  { text: "I can't say enough good things about the quality of this company. Highly, highly recommend using them!", author: "Municipal Director, Council Bluffs" },
];

/* ═══════════════════════════════════════════════════
   GoHighLevel API Integration
   Form POSTs to Netlify serverless function which
   proxies to GHL — API key stays server-side.
   ═══════════════════════════════════════════════════ */
async function submitToGHL(formData) {
  const response = await fetch('/.netlify/functions/create-contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Submission failed');
  return data;
}

/* ═════════════════ MAIN COMPONENT ═════════════════ */
export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeService, setActiveService] = useState("sweeping");
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", service: "", message: "" });
  const [formStatus, setFormStatus] = useState(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => setCurrentTestimonial((p) => (p + 1) % testimonials.length), 6000);
    return () => clearInterval(iv);
  }, []);

  const scrollTo = useCallback((id) => { setMobileOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }, []);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone || !formData.email) {
      setFormStatus("error");
      return;
    }
    setFormStatus("sending");
    try {
      await submitToGHL(formData);
      setFormStatus("success");
      setFormData({ name: "", phone: "", email: "", service: "", message: "" });
      // Reset success message after 5 seconds
      setTimeout(() => setFormStatus(null), 5000);
    } catch (err) {
      console.error('Form submission error:', err);
      setFormStatus("submit-error");
      setTimeout(() => setFormStatus(null), 4000);
    }
  };

  const navLinks = [
    { label: "Home", id: "home" }, { label: "About", id: "about" },
    { label: "Services", id: "services" }, { label: "Testimonials", id: "testimonials" },
    { label: "Contact", id: "contact" },
  ];

  const inputStyle = {
    width: "100%", padding: "14px 16px", background: C.white,
    border: `1.5px solid ${C.border}`, borderRadius: 8, color: C.text,
    fontSize: "0.95rem", fontFamily: "'DM Sans', sans-serif", outline: "none",
    transition: "border-color .2s, box-shadow .2s", boxSizing: "border-box",
  };

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", overflowX: "hidden" }}>

      <style>{`
        ::selection { background: ${C.accent}; color: ${C.white}; }
        input:focus, textarea:focus, select:focus {
          border-color: ${C.accent} !important;
          box-shadow: 0 0 0 3px ${C.accentDim} !important;
        }
        textarea { resize: vertical; }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes pulse { 0%, 100% { opacity: .6; } 50% { opacity: 1; } }
        .service-card:hover { transform: translateY(-6px) !important; border-color: ${C.accent} !important; box-shadow: 0 12px 32px rgba(204,0,0,.1) !important; }
        .service-card:hover .service-icon { transform: scale(1.1); }
        .nav-link { position: relative; }
        .nav-link::after { content: ''; position: absolute; bottom: -2px; left: 0; width: 0; height: 2px; background: ${C.accent}; transition: width .3s; }
        .nav-link:hover::after { width: 100%; }
        .cta-btn { position: relative; overflow: hidden; cursor: pointer; }
        .cta-btn::before { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.2), transparent); transition: left .5s; }
        .cta-btn:hover::before { left: 100%; }
        .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(204,0,0,.25) !important; }
        @media(max-width:768px) {
          .hero-title { font-size: 2.5rem !important; }
          .hero-subtitle { font-size: 1rem !important; }
          .section-title { font-size: 2rem !important; }
          .stats-row { flex-direction: column !important; gap: 32px !important; }
          .stats-divider { display: none !important; }
          .services-grid { flex-direction: column !important; }
          .services-detail { flex-direction: column !important; }
          .footer-grid { flex-direction: column !important; gap: 32px !important; }
          .about-grid { flex-direction: column !important; }
          .contact-grid { flex-direction: column !important; }
          .form-name-row { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ═══ NAVBAR ═══ */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        background: scrolled ? "rgba(255,255,255,.95)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? `1px solid ${C.border}` : "none",
        transition: "all .3s", padding: scrolled ? "12px 0" : "20px 0",
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div onClick={() => scrollTo("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 10, background: C.accent,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Oswald', sans-serif", fontWeight: 800, fontSize: "1.2rem", color: C.white,
            }}>NPS</div>
            <div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: scrolled ? C.black : C.white, lineHeight: 1.1, letterSpacing: "0.02em", transition: "color .3s" }}>NEBRASKA</div>
              <div style={{ fontSize: ".65rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600 }}>Power Sweeping</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 32 }} className="desktop-nav">
            {navLinks.map((l) => (
              <span key={l.id} className="nav-link" onClick={() => scrollTo(l.id)} style={{
                cursor: "pointer", color: scrolled ? C.textMuted : "rgba(255,255,255,.7)", fontSize: ".9rem", fontWeight: 500, letterSpacing: "0.04em", transition: "color .2s",
              }} onMouseEnter={(e) => e.target.style.color = scrolled ? C.black : C.white} onMouseLeave={(e) => e.target.style.color = scrolled ? C.textMuted : "rgba(255,255,255,.7)"}>{l.label}</span>
            ))}
            <button className="cta-btn" onClick={() => scrollTo("contact")} style={{
              background: C.accent, color: C.white, border: "none", padding: "10px 24px", borderRadius: 8,
              fontWeight: 700, fontSize: ".85rem", letterSpacing: "0.06em", textTransform: "uppercase",
              fontFamily: "'Oswald', sans-serif", transition: "all .3s",
            }}>Get a Quote</button>
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} style={{ display: "none", background: "none", border: "none", color: scrolled ? C.black : C.white, cursor: "pointer", padding: 8 }} className="mobile-toggle">
            {mobileOpen ? <Icons.Close /> : <Icons.Menu />}
          </button>
        </div>

        {mobileOpen && (
          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "rgba(255,255,255,.98)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${C.border}`, padding: "20px 24px" }}>
            {navLinks.map((l) => (
              <div key={l.id} onClick={() => scrollTo(l.id)} style={{ padding: "14px 0", color: C.textMuted, fontSize: "1rem", fontWeight: 500, borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}>{l.label}</div>
            ))}
            <button onClick={() => scrollTo("contact")} style={{ width: "100%", marginTop: 16, background: C.accent, color: C.white, border: "none", padding: "14px", borderRadius: 8, fontWeight: 700, fontSize: ".9rem", fontFamily: "'Oswald', sans-serif", cursor: "pointer" }}>Get a Quote</button>
          </div>
        )}
        <style>{`@media(max-width:768px) { .desktop-nav { display: none !important; } .mobile-toggle { display: block !important; } }`}</style>
      </nav>

      {/* ═══ HERO ═══ */}
      <section id="home" style={{
        position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
        background: `linear-gradient(160deg, ${C.black} 0%, #1a1a1a 50%, ${C.black} 100%)`,
      }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.04,
          backgroundImage: `linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }} />
        <div style={{ position: "absolute", top: "-20%", right: "-10%", width: 600, height: 600,
          background: `radial-gradient(circle, rgba(204,0,0,.18) 0%, transparent 70%)`, borderRadius: "50%", animation: "float 8s ease-in-out infinite",
        }} />
        <div style={{ position: "absolute", bottom: "-10%", left: "-15%", width: 500, height: 500,
          background: `radial-gradient(circle, rgba(204,0,0,.1) 0%, transparent 70%)`, borderRadius: "50%", animation: "float 10s ease-in-out infinite 2s",
        }} />

        <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 900, padding: "0 24px" }}>
          <Reveal>
            <div style={{
              display: "inline-block", padding: "6px 20px", borderRadius: 100,
              background: "rgba(204,0,0,.15)", border: "1px solid rgba(204,0,0,.3)",
              fontSize: ".8rem", fontWeight: 600, color: "#ff3333", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 24,
            }}>Omaha &bull; Lincoln &bull; Council Bluffs &bull; Beyond</div>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="hero-title" style={{
              fontFamily: "'Oswald', sans-serif", fontSize: "4.2rem", fontWeight: 800,
              lineHeight: 1.05, color: C.white, marginBottom: 24, letterSpacing: "-0.01em",
            }}>
              <TypedText text="Nebraska's Premier" speed={50} /><br />
              <span style={{ color: C.accent }}>Power Sweeping</span> Team
            </h1>
          </Reveal>
          <Reveal delay={0.25}>
            <p className="hero-subtitle" style={{ fontSize: "1.15rem", color: "rgba(255,255,255,.65)", maxWidth: 640, margin: "0 auto 40px", lineHeight: 1.7 }}>
              Full-service street sweeping, concrete sealing, and densifier treatments. Our fleet of mechanical and vacuum trucks keeps lots and roadways spotless year-round.
            </p>
          </Reveal>
          <Reveal delay={0.4}>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="cta-btn" onClick={() => scrollTo("contact")} style={{
                background: C.accent, color: C.white, border: "none", padding: "16px 36px", borderRadius: 10,
                fontWeight: 700, fontSize: ".95rem", letterSpacing: "0.06em", textTransform: "uppercase",
                fontFamily: "'Oswald', sans-serif", transition: "all .3s", cursor: "pointer",
              }}>Request Same-Day Quote</button>
              <button onClick={() => scrollTo("services")} style={{
                background: "rgba(255,255,255,.08)", color: C.white, border: "1px solid rgba(255,255,255,.2)",
                padding: "16px 36px", borderRadius: 10, fontWeight: 600, fontSize: ".95rem", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", transition: "all .3s",
              }} onMouseEnter={(e) => { e.target.style.background = "rgba(255,255,255,.14)"; }} onMouseLeave={(e) => { e.target.style.background = "rgba(255,255,255,.08)"; }}>
                Explore Services
              </button>
            </div>
          </Reveal>
        </div>

        <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, animation: "pulse 2s ease-in-out infinite" }}>
          <div style={{ width: 24, height: 40, borderRadius: 12, border: "2px solid rgba(255,255,255,.2)", position: "relative" }}>
            <div style={{ width: 4, height: 8, borderRadius: 2, background: C.accent, position: "absolute", top: 6, left: "50%", transform: "translateX(-50%)", animation: "float 1.5s ease-in-out infinite" }} />
          </div>
        </div>
      </section>

      {/* ═══ STATS BAR ═══ */}
      <section style={{ background: C.white, borderBottom: `1px solid ${C.border}`, padding: "56px 24px" }}>
        <div className="stats-row" style={{ maxWidth: 1000, margin: "0 auto", display: "flex", justifyContent: "space-around", alignItems: "center" }}>
          <AnimatedCounter end={500} suffix="+" label="Properties Serviced" />
          <div className="stats-divider" style={{ width: 1, height: 48, background: C.border }} />
          <AnimatedCounter end={12} suffix="+" label="Years Experience" />
          <div className="stats-divider" style={{ width: 1, height: 48, background: C.border }} />
          <AnimatedCounter end={24} suffix="/7" label="Support Available" />
          <div className="stats-divider" style={{ width: 1, height: 48, background: C.border }} />
          <AnimatedCounter end={100} suffix="%" label="Satisfaction Rate" />
        </div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <section id="about" style={{ padding: "100px 24px", background: C.white }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="about-grid" style={{ display: "flex", gap: 64, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <Reveal>
                <div style={{ fontSize: ".8rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>About Nebraska Power Sweeping</div>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="section-title" style={{ fontFamily: "'Oswald', sans-serif", fontSize: "2.8rem", fontWeight: 800, color: C.black, lineHeight: 1.1, marginBottom: 24 }}>
                  Your Single Source for<br /><span style={{ color: C.accent }}>Total Pavement Care</span>
                </h2>
              </Reveal>
              <Reveal delay={0.2}>
                <p style={{ color: C.textMuted, lineHeight: 1.8, marginBottom: 20, fontSize: ".95rem" }}>
                  Nebraska Power Sweeping is the premier provider of professional street sweeping services in Omaha, Lincoln, and throughout Nebraska. We ensure that parking lots, streets, construction sites, and commercial properties are spotless and safe.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                <p style={{ color: C.textMuted, lineHeight: 1.8, marginBottom: 32, fontSize: ".95rem" }}>
                  We're certified in concrete sealing and densifier applications, giving clients a single source for total pavement care. By keeping streets clean and free of debris, we help prevent harmful materials from entering local water systems, contributing to a healthier ecosystem.
                </p>
              </Reveal>
              <Reveal delay={0.4}>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {["State-of-the-art mechanical & vacuum fleet", "Certified concrete sealing & densifier applications", "Businesses, municipalities & property managers", "Responsible stormwater management"].map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Icons.Check /><span style={{ color: C.text, fontSize: ".9rem" }}>{item}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <div style={{ flex: 1 }}>
              <Reveal direction="right" delay={0.2}>
                <div style={{
                  position: "relative", borderRadius: 16, overflow: "hidden",
                  background: C.bgCard, border: `1px solid ${C.border}`, padding: 40,
                  boxShadow: "0 4px 24px rgba(0,0,0,.04)",
                }}>
                  <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, background: `radial-gradient(circle, rgba(204,0,0,.08) 0%, transparent 70%)`, borderRadius: "50%" }} />
                  <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: "1.3rem", fontWeight: 700, color: C.black, marginBottom: 24 }}>
                    Committed to Quality Service &amp; the Industry
                  </div>
                  <p style={{ color: C.textMuted, fontSize: ".9rem", lineHeight: 1.7, marginBottom: 32 }}>
                    When you choose NPS, you choose a company driven by results and industry education. We're proud members of leading professional organizations.
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                    {[{ name: "NAPSA", desc: "National Member" }, { name: "NAWIC", desc: "Certified" }, { name: "AGC", desc: "NE Chapter" }, { name: "IREM", desc: "NE Chapter" }].map((org, i) => (
                      <div key={i} style={{ background: C.white, borderRadius: 10, padding: "16px", border: `1px solid ${C.border}`, textAlign: "center" }}>
                        <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, color: C.accent, fontSize: "1.1rem" }}>{org.name}</div>
                        <div style={{ fontSize: ".75rem", color: C.textMuted, marginTop: 4 }}>{org.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SERVICES ═══ */}
      <section id="services" style={{ padding: "100px 24px", background: C.bgCard }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <Reveal><div style={{ fontSize: ".8rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>What We Do</div></Reveal>
            <Reveal delay={0.1}>
              <h2 className="section-title" style={{ fontFamily: "'Oswald', sans-serif", fontSize: "2.8rem", fontWeight: 800, color: C.black, lineHeight: 1.1, marginBottom: 16 }}>
                Our <span style={{ color: C.accent }}>Services</span>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p style={{ color: C.textMuted, maxWidth: 600, margin: "0 auto", lineHeight: 1.7 }}>
                From routine parking lot sweeping to commercial-grade concrete protection, we deliver complete pavement care solutions across Eastern Nebraska and Western Iowa.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <div className="services-grid" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 48 }}>
              {services.map((s) => (
                <button key={s.id} onClick={() => setActiveService(s.id)} style={{
                  background: activeService === s.id ? C.accent : C.white,
                  border: `1.5px solid ${activeService === s.id ? C.accent : C.border}`,
                  color: activeService === s.id ? C.white : C.textMuted,
                  padding: "12px 20px", borderRadius: 10, cursor: "pointer",
                  fontWeight: 600, fontSize: ".85rem", fontFamily: "'DM Sans', sans-serif",
                  transition: "all .25s", whiteSpace: "nowrap",
                }}>{s.title}</button>
              ))}
            </div>
          </Reveal>

          {services.filter((s) => s.id === activeService).map((s) => (
            <div key={s.id} className="services-detail" style={{
              display: "flex", gap: 48, alignItems: "flex-start",
              background: C.white, borderRadius: 20, border: `1px solid ${C.border}`,
              padding: "48px", overflow: "hidden", position: "relative",
              boxShadow: "0 4px 24px rgba(0,0,0,.04)",
            }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: 300, height: 300, background: `radial-gradient(circle, ${C.accentDim} 0%, transparent 70%)`, pointerEvents: "none" }} />
              <div style={{ flex: "1 1 60%", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                  <div style={{ width: 64, height: 64, borderRadius: 14, background: C.accentDim, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <s.icon />
                  </div>
                  <h3 style={{ fontFamily: "'Oswald', sans-serif", fontSize: "1.8rem", fontWeight: 700, color: C.black }}>{s.title}</h3>
                </div>
                <p style={{ color: C.textMuted, lineHeight: 1.8, fontSize: "1rem", marginBottom: 24 }}>{s.short}</p>
                <button className="cta-btn" onClick={() => scrollTo("contact")} style={{
                  background: C.accent, color: C.white, border: "none", padding: "14px 28px", borderRadius: 10,
                  fontWeight: 700, fontSize: ".85rem", letterSpacing: "0.06em", textTransform: "uppercase",
                  fontFamily: "'Oswald', sans-serif", transition: "all .3s", cursor: "pointer",
                  display: "inline-flex", alignItems: "center", gap: 8,
                }}>Request a Quote <Icons.ArrowRight /></button>
              </div>
              <div style={{ flex: "1 1 40%", position: "relative" }}>
                <div style={{ fontSize: ".75rem", color: C.accent, letterSpacing: ".12em", textTransform: "uppercase", fontWeight: 700, marginBottom: 16 }}>What's Included</div>
                {s.details.map((d, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: i < s.details.length - 1 ? `1px solid ${C.border}` : "none" }}>
                    <Icons.Check /><span style={{ color: C.text, fontSize: ".9rem" }}>{d}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 32 }}>
            {services.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.08}>
                <div className="service-card" onClick={() => setActiveService(s.id)} style={{
                  background: activeService === s.id ? C.accentDim : C.white,
                  border: `1.5px solid ${activeService === s.id ? `rgba(204,0,0,.2)` : C.border}`,
                  borderRadius: 14, padding: "24px 20px", cursor: "pointer", transition: "all .3s", textAlign: "center",
                  boxShadow: "0 2px 12px rgba(0,0,0,.03)",
                }}>
                  <div className="service-icon" style={{ transition: "transform .3s", marginBottom: 12 }}><s.icon /></div>
                  <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: ".9rem", color: activeService === s.id ? C.accent : C.black }}>{s.title}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section id="testimonials" style={{ padding: "100px 24px", background: C.white }}>
        <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
          <Reveal><div style={{ fontSize: ".8rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Testimonials</div></Reveal>
          <Reveal delay={0.1}>
            <h2 className="section-title" style={{ fontFamily: "'Oswald', sans-serif", fontSize: "2.8rem", fontWeight: 800, color: C.black, lineHeight: 1.1, marginBottom: 48 }}>
              What Our <span style={{ color: C.accent }}>Clients</span> Say
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div style={{ position: "relative", minHeight: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {testimonials.map((t, i) => (
                <div key={i} style={{
                  position: i === currentTestimonial ? "relative" : "absolute",
                  opacity: i === currentTestimonial ? 1 : 0,
                  transform: i === currentTestimonial ? "translateY(0)" : "translateY(20px)",
                  transition: "all .6s cubic-bezier(.16,1,.3,1)",
                  pointerEvents: i === currentTestimonial ? "auto" : "none",
                }}>
                  <div style={{ fontSize: "4rem", color: C.accent, fontFamily: "Georgia, serif", lineHeight: 1, marginBottom: 16, opacity: .25 }}>"</div>
                  <p style={{ fontSize: "1.2rem", color: C.text, lineHeight: 1.8, fontStyle: "italic", marginBottom: 24, maxWidth: 600, margin: "0 auto 24px" }}>{t.text}</p>
                  <div style={{ display: "flex", justifyContent: "center", gap: 4, marginBottom: 12 }}>
                    {[...Array(5)].map((_, j) => <Icons.Star key={j} />)}
                  </div>
                  <div style={{ color: C.accent, fontWeight: 600, fontSize: ".9rem" }}>{t.author}</div>
                </div>
              ))}
            </div>
          </Reveal>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 32 }}>
            {testimonials.map((_, i) => (
              <button key={i} onClick={() => setCurrentTestimonial(i)} style={{
                width: i === currentTestimonial ? 32 : 10, height: 10, borderRadius: 5,
                background: i === currentTestimonial ? C.accent : "rgba(0,0,0,.12)",
                border: "none", cursor: "pointer", transition: "all .3s",
              }} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SERVICE AREAS ═══ */}
      <section style={{ padding: "80px 24px", background: C.black }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>
          <Reveal>
            <h2 style={{ fontFamily: "'Oswald', sans-serif", fontSize: "2rem", fontWeight: 700, color: C.white, marginBottom: 24 }}>
              Proudly Serving <span style={{ color: C.accent }}>Eastern Nebraska</span> &amp; <span style={{ color: C.accent }}>Western Iowa</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
              {["Omaha", "Lincoln", "Council Bluffs", "Bellevue", "Gretna", "Papillion", "La Vista", "Elkhorn", "Ashland", "Waverly", "Seward", "Ralston"].map((city, i) => (
                <span key={i} style={{
                  padding: "8px 18px", borderRadius: 8, background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.12)", color: "rgba(255,255,255,.7)", fontSize: ".85rem", fontWeight: 500,
                }}>{city}</span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ CONTACT ═══ */}
      <section id="contact" style={{ padding: "100px 24px", background: C.white }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <Reveal><div style={{ fontSize: ".8rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Contact Us</div></Reveal>
            <Reveal delay={0.1}>
              <h2 className="section-title" style={{ fontFamily: "'Oswald', sans-serif", fontSize: "2.8rem", fontWeight: 800, color: C.black, lineHeight: 1.1, marginBottom: 16 }}>
                Get Your <span style={{ color: C.accent }}>Same-Day Quote</span>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p style={{ color: C.textMuted, maxWidth: 560, margin: "0 auto", lineHeight: 1.7 }}>
                Ready to get started? Send us your details and we'll get back to you right away with a customized quote for your property.
              </p>
            </Reveal>
          </div>

          <div className="contact-grid" style={{ display: "flex", gap: 48 }}>
            {/* ── FORM ── */}
            <Reveal style={{ flex: "1 1 60%" }}>
              <div style={{ background: C.bgCard, borderRadius: 20, border: `1px solid ${C.border}`, padding: 40, boxShadow: "0 4px 24px rgba(0,0,0,.04)" }}>
                <div className="form-name-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                  <div>
                    <label style={{ fontSize: ".8rem", color: C.textMuted, marginBottom: 6, display: "block", fontWeight: 600, letterSpacing: ".04em" }}>Full Name *</label>
                    <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="John Smith" style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ fontSize: ".8rem", color: C.textMuted, marginBottom: 6, display: "block", fontWeight: 600, letterSpacing: ".04em" }}>Phone *</label>
                    <input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="(402) 555-0123" style={inputStyle} />
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: ".8rem", color: C.textMuted, marginBottom: 6, display: "block", fontWeight: 600, letterSpacing: ".04em" }}>Email *</label>
                  <input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="john@company.com" style={inputStyle} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: ".8rem", color: C.textMuted, marginBottom: 6, display: "block", fontWeight: 600, letterSpacing: ".04em" }}>Service Interested In</label>
                  <select value={formData.service} onChange={(e) => setFormData({ ...formData, service: e.target.value })} style={{ ...inputStyle, appearance: "auto" }}>
                    <option value="">Select a service...</option>
                    {services.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ fontSize: ".8rem", color: C.textMuted, marginBottom: 6, display: "block", fontWeight: 600, letterSpacing: ".04em" }}>Message</label>
                  <textarea value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder="Tell us about your project or property..." rows={4} style={inputStyle} />
                </div>
                <button className="cta-btn" onClick={handleSubmit} disabled={formStatus === "sending"} style={{
                  width: "100%", background: formStatus === "success" ? "#22c55e" : C.accent,
                  color: C.white, border: "none", padding: "16px", borderRadius: 10,
                  fontWeight: 700, fontSize: ".95rem", letterSpacing: "0.06em", textTransform: "uppercase",
                  fontFamily: "'Oswald', sans-serif", transition: "all .3s", cursor: "pointer",
                  opacity: formStatus === "sending" ? 0.7 : 1,
                }}>
                  {formStatus === "sending" ? "Sending..." : formStatus === "success" ? "Message Sent! We'll Be In Touch." : formStatus === "error" ? "Please Fill Required Fields" : formStatus === "submit-error" ? "Something Went Wrong — Try Again" : "Send Message"}
                </button>
                {formStatus === "error" && <p style={{ color: C.accent, fontSize: ".8rem", marginTop: 8, textAlign: "center" }}>Please fill in all required fields.</p>}
              </div>
            </Reveal>

            {/* ── SIDEBAR ── */}
            <Reveal direction="right" delay={0.2} style={{ flex: "1 1 40%" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {[
                  { icon: <Icons.Phone />, label: "Call Us", value: "402.207.6541", href: "tel:4022076541" },
                  { icon: <Icons.Mail />, label: "Email Us", value: "nebraskapowersweeping@gmail.com", href: "mailto:nebraskapowersweeping@gmail.com" },
                  { icon: <Icons.Location />, label: "Visit Us", value: "21827 R&R Rd, Gretna, NE", href: "https://maps.google.com/?q=21827+R%26R+Rd+Gretna+NE" },
                ].map((item, i) => (
                  <a key={i} href={item.href} target="_blank" rel="noopener noreferrer" style={{
                    display: "flex", alignItems: "flex-start", gap: 16,
                    background: C.bgCard, borderRadius: 14, border: `1px solid ${C.border}`,
                    padding: "24px", textDecoration: "none", transition: "all .3s",
                    boxShadow: "0 2px 12px rgba(0,0,0,.03)",
                  }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(204,0,0,.2)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(204,0,0,.06)"; }}
                     onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,.03)"; }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: C.accentDim, display: "flex", alignItems: "center", justifyContent: "center", color: C.accent, flexShrink: 0 }}>{item.icon}</div>
                    <div>
                      <div style={{ fontSize: ".75rem", color: C.textMuted, letterSpacing: ".1em", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>{item.label}</div>
                      <div style={{ color: C.black, fontWeight: 600, fontSize: ".95rem" }}>{item.value}</div>
                    </div>
                  </a>
                ))}

                {/* ── GHL CALENDAR EMBED ── */}
                <div style={{ background: C.bgCard, borderRadius: 14, border: `1px solid ${C.border}`, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,.03)" }}>
                  <div style={{ padding: "20px 24px 0", textAlign: "center" }}>
                    <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, color: C.black, fontSize: "1.1rem", marginBottom: 4 }}>Book a Consultation</div>
                    <p style={{ color: C.textMuted, fontSize: ".8rem", lineHeight: 1.5 }}>Pick a time and we'll assess your property needs.</p>
                  </div>
                  <iframe
                    src="https://api.leadconnectorhq.com/widget/booking/XHoXB2D3MOevxSc1fMCh"
                    style={{ width: "100%", height: 600, border: "none" }}
                    title="Book a consultation with Nebraska Power Sweeping"
                    loading="lazy"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ background: C.black, padding: "64px 24px 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="footer-grid" style={{ display: "flex", justifyContent: "space-between", gap: 48, marginBottom: 48 }}>
            <div style={{ maxWidth: 320 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Oswald', sans-serif", fontWeight: 800, fontSize: "1rem", color: C.white }}>NPS</div>
                <div>
                  <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: "1rem", color: C.white }}>NEBRASKA</div>
                  <div style={{ fontSize: ".6rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600 }}>Power Sweeping</div>
                </div>
              </div>
              <p style={{ color: "rgba(255,255,255,.55)", fontSize: ".85rem", lineHeight: 1.7 }}>
                Your trusted partner for street sweeping, concrete sealing, and densifier treatments across Eastern Nebraska and Western Iowa.
              </p>
            </div>

            <div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, color: C.white, fontSize: ".9rem", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 16 }}>Services</div>
              {services.map((s) => (
                <div key={s.id} style={{ marginBottom: 8 }}>
                  <span onClick={() => { setActiveService(s.id); scrollTo("services"); }} style={{ color: "rgba(255,255,255,.5)", fontSize: ".85rem", cursor: "pointer", transition: "color .2s" }}
                    onMouseEnter={(e) => e.target.style.color = C.accent} onMouseLeave={(e) => e.target.style.color = "rgba(255,255,255,.5)"}>{s.title}</span>
                </div>
              ))}
            </div>

            <div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, color: C.white, fontSize: ".9rem", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 16 }}>Contact</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <a href="tel:4022076541" style={{ color: "rgba(255,255,255,.5)", fontSize: ".85rem", textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}><Icons.Phone /> 402.207.6541</a>
                <a href="mailto:nebraskapowersweeping@gmail.com" style={{ color: "rgba(255,255,255,.5)", fontSize: ".85rem", textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}><Icons.Mail /> nebraskapowersweeping@gmail.com</a>
                <span style={{ color: "rgba(255,255,255,.5)", fontSize: ".85rem", display: "flex", alignItems: "center", gap: 8 }}><Icons.Location /> 21827 R&R Rd, Gretna, NE</span>
              </div>
            </div>
          </div>

          <div style={{ borderTop: "1px solid rgba(255,255,255,.1)", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div style={{ color: "rgba(255,255,255,.4)", fontSize: ".8rem" }}>&copy; {new Date().getFullYear()} Nebraska Power Sweeping. All rights reserved.</div>
            <div style={{ color: "rgba(255,255,255,.4)", fontSize: ".8rem" }}>Powered by <span style={{ color: C.accent }}>GoHighLevel</span></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
