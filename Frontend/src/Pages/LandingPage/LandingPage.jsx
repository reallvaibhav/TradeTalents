import React, { useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaBrain, FaSearch, FaHandshake, FaCalendarCheck, FaShieldAlt, FaStar } from "react-icons/fa";
import "./LandingPage.css";

const LandingPage = () => {

  useEffect(() => {
    // Basic Intersection Observer to trigger scroll animations
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animation = "stagger-fade 0.6s ease-out forwards";
          entry.target.style.opacity = 1;
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(el => {
      el.style.opacity = 0; // initial state
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ backgroundColor: "var(--bg-color)" }}>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="mesh-bg">
          <div className="mesh-blob blob-1"></div>
          <div className="mesh-blob blob-2"></div>
          <div className="mesh-blob blob-3"></div>
          <div className="animated-grid"></div>
          <div className="floating-particles">
            <div className="particle particle-1"></div>
            <div className="particle particle-2"></div>
            <div className="particle particle-3"></div>
            <div className="particle particle-4"></div>
            <div className="particle particle-5"></div>
          </div>
        </div>

        <div className="hero-content">
          <h1 className="hero-headline">
            <span style={{ animationDelay: "0.1s" }}>Trade what you know.</span><br/>
            <span style={{ animationDelay: "0.2s" }}>Learn what you don't.</span>
          </h1>
          <p className="hero-subtext">
            TradeTalents connects curious minds swap your expertise with someone who has exactly what you need. No money. Just knowledge.
          </p>
          <div className="hero-ctas">
            <Link to="/login" className="glowing-btn-orange" style={{ textDecoration: "none" }}>Get Started Free</Link>
            <a href="#how-it-works" className="btn-ghost">See How It Works</a>
          </div>
          <div className="stat-ticker">
            2,400+ Skills Listed &bull; 840 Active Swaps &bull; 190 Countries
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="section-padding">
        <Container>
          <div className="text-center animate-on-scroll">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Three simple steps to start your learning journey.</p>
          </div>
          <Row className="gy-4">
            <Col md={4} className="animate-on-scroll" style={{ animationDelay: "0.1s" }}>
              <div className="glass-card text-center h-100">
                <div style={{ fontSize: "3rem", color: "var(--primary)", marginBottom: "20px" }}><FaBrain /></div>
                <h4 style={{ fontFamily: "var(--font-hero)", fontWeight: 700, marginBottom: "15px" }}>1. List Your Skill</h4>
                <p style={{ color: "var(--text-muted)" }}>Tell us what you're great at. Anything counts.</p>
              </div>
            </Col>
            <Col md={4} className="animate-on-scroll" style={{ animationDelay: "0.2s" }}>
              <div className="glass-card text-center h-100">
                <div style={{ fontSize: "3rem", color: "var(--accent)", marginBottom: "20px" }}><FaSearch /></div>
                <h4 style={{ fontFamily: "var(--font-hero)", fontWeight: 700, marginBottom: "15px" }}>2. Find Your Match</h4>
                <p style={{ color: "var(--text-muted)" }}>Browse people who have what you want, who want what you have.</p>
              </div>
            </Col>
            <Col md={4} className="animate-on-scroll" style={{ animationDelay: "0.3s" }}>
              <div className="glass-card text-center h-100">
                <div style={{ fontSize: "3rem", color: "var(--warm-pop)", marginBottom: "20px" }}><FaHandshake /></div>
                <h4 style={{ fontFamily: "var(--font-hero)", fontWeight: 700, marginBottom: "15px" }}>3. Start Swapping</h4>
                <p style={{ color: "var(--text-muted)" }}>Connect, schedule, and learn zero cost.</p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section id="features" className="section-padding" style={{ backgroundColor: "rgba(17,17,24,0.3)" }}>
        <Container>
          <div className="text-center animate-on-scroll">
            <h2 className="section-title">Why TradeTalents?</h2>
            <p className="section-subtitle">Built for seamless knowledge exchange.</p>
          </div>
          <Row className="gy-4">
            <Col md={7} className="animate-on-scroll">
              <div className="glass-card feature-tall">
                <h3 style={{ fontFamily: "var(--font-hero)", fontWeight: 700 }}>Smart Match Algorithm</h3>
                <p style={{ color: "var(--text-muted)", marginTop: "10px" }}>Our platform finds the perfect balance of what you want and what you can give, proposing the best possible learning partners globally.</p>
                <div className="feature-graph-container">
                  <div className="dot dot-1"></div>
                  <div className="dot dot-2"></div>
                  <div className="dot dot-3"></div>
                  <div className="dot dot-4"></div>
                  <svg style={{ position: "absolute", width: "100%", height: "100%", top: 0, left: 0 }}>
                    <line x1="30%" y1="20%" x2="80%" y2="50%" stroke="rgba(45,212,191,0.3)" strokeWidth="2" strokeDasharray="5,5" />
                    <line x1="30%" y1="20%" x2="20%" y2="70%" stroke="rgba(45,212,191,0.3)" strokeWidth="2" strokeDasharray="5,5" />
                    <line x1="80%" y1="50%" x2="70%" y2="80%" stroke="rgba(124,58,237,0.3)" strokeWidth="2" strokeDasharray="5,5" />
                    <line x1="20%" y1="70%" x2="70%" y2="80%" stroke="rgba(124,58,237,0.3)" strokeWidth="2" strokeDasharray="5,5" />
                  </svg>
                </div>
              </div>
            </Col>
            <Col md={5}>
              <Row className="gy-4">
                <Col xs={12} className="animate-on-scroll" style={{ animationDelay: "0.2s" }}>
                  <div className="glass-card">
                    <div style={{ fontSize: "2rem", color: "var(--primary)", marginBottom: "15px" }}><FaCalendarCheck /></div>
                    <h4 style={{ fontFamily: "var(--font-hero)", fontWeight: 700 }}>Built-in Scheduling</h4>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: 0 }}>Sync your calendars easily and pick the time that works for both of you within our integrated chat.</p>
                  </div>
                </Col>
                <Col xs={12} className="animate-on-scroll" style={{ animationDelay: "0.4s" }}>
                  <div className="glass-card">
                    <div style={{ fontSize: "2rem", color: "var(--accent)", marginBottom: "15px" }}><FaShieldAlt /></div>
                    <h4 style={{ fontFamily: "var(--font-hero)", fontWeight: 700 }}>Verified Skill Badges</h4>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: 0 }}>Gain credibility with community endorsements and level up your profile as you share more knowledge.</p>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="section-padding overflow-hidden">
        <Container>
          <div className="text-center animate-on-scroll">
            <h2 className="section-title">Community Stories</h2>
          </div>
        </Container>
        <div className="marquee-container mt-5">
          <div className="marquee-content">
            {/* Duplicate for infinite effect */}
            {[...Array(2)].map((_, idx) => (
              <React.Fragment key={idx}>
                <div className="glass-card testimonial-card">
                  <div className="d-flex align-items-center mb-3">
                    <div className="avatar-ring me-3"><div className="avatar-inner">AS</div></div>
                    <div>
                      <h6 className="mb-0" style={{ fontWeight: 700, color: "var(--text-primary)" }}>Aarav S.</h6>
                      <small style={{ color: "var(--text-muted)" }}>Mumbai</small>
                    </div>
                    <div className="ms-auto" style={{ color: "#FBBF24" }}><FaStar/><FaStar/><FaStar/><FaStar/><FaStar/></div>
                  </div>
                  <p style={{ fontStyle: "italic", color: "var(--text-primary)" }}>"I traded Python lessons for guitar classes. Best deal of my life. The community here is just amazing."</p>
                </div>
                <div className="glass-card testimonial-card">
                  <div className="d-flex align-items-center mb-3">
                    <div className="avatar-ring me-3"><div className="avatar-inner" style={{ background: "var(--bg-color)" }}>YT</div></div>
                    <div>
                      <h6 className="mb-0" style={{ fontWeight: 700, color: "var(--text-primary)" }}>Yuki T.</h6>
                      <small style={{ color: "var(--text-muted)" }}>Tokyo</small>
                    </div>
                    <div className="ms-auto" style={{ color: "#FBBF24" }}><FaStar/><FaStar/><FaStar/><FaStar/><FaStar/></div>
                  </div>
                  <p style={{ fontStyle: "italic", color: "var(--text-primary)" }}>"Found a language partner in 10 minutes. Swapped English for Japanese. Definitely recommend!"</p>
                </div>
                <div className="glass-card testimonial-card">
                  <div className="d-flex align-items-center mb-3">
                    <div className="avatar-ring me-3"><div className="avatar-inner">MJ</div></div>
                    <div>
                      <h6 className="mb-0" style={{ fontWeight: 700, color: "var(--text-primary)" }}>Maria J.</h6>
                      <small style={{ color: "var(--text-muted)" }}>Madrid</small>
                    </div>
                    <div className="ms-auto" style={{ color: "#FBBF24" }}><FaStar/><FaStar/><FaStar/><FaStar/><FaStar/></div>
                  </div>
                  <p style={{ fontStyle: "italic", color: "var(--text-primary)" }}>"Taught some React frontend, learned digital marketing. It's perfectly balanced and completely free."</p>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding mb-5">
        <Container>
          <div className="cta-section animate-on-scroll text-center">
            <div className="cta-inner">
              <h2 className="section-title" style={{ fontSize: "clamp(2rem, 5vw, 4rem)" }}>Your next skill is one swap away.</h2>
              <p className="section-subtitle mx-auto" style={{ maxWidth: "600px" }}>Join thousands of people growing together — for free.</p>
              <Link to="/login" className="glowing-btn-orange mt-2" style={{ padding: "18px 40px", fontSize: "1.2rem", textDecoration: "none" }}>Get Started Free</Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default LandingPage;
