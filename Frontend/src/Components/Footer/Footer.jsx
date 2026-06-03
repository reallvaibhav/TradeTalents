import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";

const Footer = () => {
  const location = useLocation();
  if (location.pathname === "/login") return null;

  return (
    <footer style={{ backgroundColor: "#0A0A0F", borderTop: "1px solid #2DD4BF", padding: "40px 0 20px 0" }}>
      <Container>
        <Row className="gy-4">
          <Col md={4} className="text-start">
            <h5 style={{ fontFamily: "Syne, sans-serif", color: "#F1F5F9", fontWeight: 700 }}>TRADE TALENTS ↔</h5>
            <p style={{ color: "#64748B", fontSize: "0.9rem" }}>Built on generosity. Trade what you know. Learn what you don't.</p>
          </Col>
          <Col md={4} className="text-start">
            <h6 style={{ color: "#F1F5F9", fontWeight: 600 }}>Quick Links</h6>
            <ul className="list-unstyled" style={{ lineHeight: "2" }}>
              <li><Link to="/about_us" style={{ color: "#64748B", textDecoration: "none" }}>About Us</Link></li>
              <li><a href="/#how-it-works" style={{ color: "#64748B", textDecoration: "none" }}>How It Works</a></li>
            </ul>
          </Col>
          <Col md={4} className="text-start">
            <h6 style={{ color: "#F1F5F9", fontWeight: 600 }}>Socials</h6>
            <ul className="list-unstyled" style={{ lineHeight: "2" }}>
              <li><a href="#" style={{ color: "#64748B", textDecoration: "none" }}>Twitter</a></li>
              <li><a href="#" style={{ color: "#64748B", textDecoration: "none" }}>Instagram</a></li>
              <li><a href="#" style={{ color: "#64748B", textDecoration: "none" }}>GitHub</a></li>
            </ul>
          </Col>
        </Row>
        <div className="text-center mt-4 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)", color: "#64748B", fontSize: "0.85rem" }}>
          &copy; 2026 TradeTalents. All rights reserved.
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
