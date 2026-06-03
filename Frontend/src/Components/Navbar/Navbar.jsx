import React, { useEffect } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Link } from "react-router-dom";
import Offcanvas from "react-bootstrap/Offcanvas";
import { useUser } from "../../util/UserContext";
import { Dropdown } from "react-bootstrap";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";
import { FaSearch } from "react-icons/fa";

const GlobalSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    try {
      const { data } = await axios.get(`http://localhost:8000/user/search?q=${val.replace('@','')}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      setResults(data.data || []);
      setShowDropdown(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelect = (username) => {
    setQuery("");
    setShowDropdown(false);
    navigate(`/profile/${username}`);
  };

  return (
    <div className="global-search-container" style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <div style={{ position: "relative", width: "100%" }}>
        <FaSearch style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#64748b", pointerEvents: "none" }} />
        <input
          type="text"
          className="global-search-input"
          placeholder="Search users..."
          value={query}
          onChange={handleSearch}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          onFocus={() => { if (results.length > 0) setShowDropdown(true); }}
        />
      </div>
      {showDropdown && results.length > 0 && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          marginTop: "8px",
          background: "#1e293b",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "12px",
          overflow: "hidden",
          zIndex: 1000,
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)"
        }}>
          {results.map(u => (
            <div
              key={u._id}
              onClick={() => handleSelect(u.username)}
              style={{
                padding: "10px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer",
                borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
              <img src={u.picture || "https://via.placeholder.com/150"} alt="" style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "0.9rem", color: "#f8fafc", fontWeight: "500" }}>{u.name || u.username}</span>
                <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>@{u.username}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const UserProfileDropdown = () => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    // Perform logout logic
    localStorage.removeItem("userInfo");
    setUser(null);
    try {
      const response = await axios.get("/auth/logout");
      window.location.href = "http://localhost:5173/";
    } catch (error) {
      console.log(error);
      if (error?.response?.data?.message) {
        console.error(error.response.data.message);
      }
    }
  };

  const CustomToggle = React.forwardRef(({ children, onClick }, ref) => (
    <div
      href=""
      ref={ref}
      onClick={(e) => {
        onClick(e);
      }}
      style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
    >
      <div
        style={{
          width: "32px",
          height: "32px",
          borderRadius: "50%",
          overflow: "hidden",
          marginRight: "10px",
        }}
      >
        <img
          src={user?.picture} // Replace with your image URL
          alt="User Avatar"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      {children}
      &#x25bc;
    </div>
  ));

  const CustomMenu = React.forwardRef(({ children, style, className, "aria-labelledby": labeledBy }, ref) => {
    const [value, setValue] = useState("");

    return (
      <div ref={ref} style={style} className={className} aria-labelledby={labeledBy}>
        <ul className="list-unstyled">
          {React.Children.toArray(children).filter(
            (child) => !value || child.props.children.toLowerCase().startsWith(value)
          )}
        </ul>
      </div>
    );
  });

  return (
    <Dropdown>
      <Dropdown.Toggle as={CustomToggle} id="dropdown-custom-components" />

      <Dropdown.Menu as={CustomMenu}>
        <Dropdown.Item
          onClick={() => {
            console.log(user.username);
            navigate(`/profile/${user.username}`);
          }}
        >
          Profile
        </Dropdown.Item>
        <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
};

const Header = () => {
  const [navUser, setNavUser] = useState(null);
  const { user } = useUser();
  const [discover, setDiscover] = useState(false);

  useEffect(() => {
    setNavUser(JSON.parse(localStorage.getItem("userInfo")));
    // console.log("navUser", navUser);
  }, [user]);

  useEffect(() => {
    const handleUrlChange = () => {
      // Your logic to run when there is a change in the URL
      console.log("URL has changed:", window.location.href);
    };
    window.addEventListener("popstate", handleUrlChange);

    const temp = window.location.href.split("/");
    const url = temp.pop();
    if (url.startsWith("discover")) {
      setDiscover(true);
    } else {
      setDiscover(false);
    }
    return () => {
      window.removeEventListener("popstate", handleUrlChange);
    };
  }, [window.location.href]);

  return (
    <>
      <Navbar key="md" expand="md" className="glass-navbar sticky-top">
        <Container fluid>
          <Navbar.Brand href="/" className="brand-logo">
            TRADE TALENTS <span className="swap-icon">↔</span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls={`offcanvasNavbar-expand-md`} />
          <Navbar.Offcanvas
            id={`offcanvasNavbar-expand-md`}
            aria-labelledby={`offcanvasNavbarLabel-expand-md`}
            placement="end"
            style={{ backgroundColor: "#111118", color: "#F1F5F9" }}
          >
            <Offcanvas.Header closeButton closeVariant="white">
              <Offcanvas.Title id={`offcanvasNavbarLabel-expand-md`} className="brand-logo">
                TRADE TALENTS <span className="swap-icon">↔</span>
              </Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <Nav className="justify-content-end flex-grow-1 pe-3 align-items-center">
                {navUser !== null ? (
                  <>
                    <GlobalSearch />
                    <Nav.Link as={Link} to="/discover" className="nav-link-custom">
                      Discover
                    </Nav.Link>
                    <Nav.Link as={Link} to="/chats" className="nav-link-custom">
                      Your Chats
                    </Nav.Link>
                    {discover && (
                      <>
                        <Nav.Link href="#for-you" className="nav-link-custom d-md-none" style={{ color: "#F97316" }}>
                          For You
                        </Nav.Link>
                        <Nav.Link href="#popular" className="nav-link-custom d-md-none" style={{ color: "#2DD4BF" }}>
                          Popular
                        </Nav.Link>
                        <Nav.Link href="#web-development" className="nav-link-custom d-md-none">
                          Web Development
                        </Nav.Link>
                        <Nav.Link href="#machine-learning" className="nav-link-custom d-md-none">
                          Machine Learning
                        </Nav.Link>
                        <Nav.Link href="#others" className="nav-link-custom d-md-none">
                          Others
                        </Nav.Link>
                      </>
                    )}
                    <Nav.Link as={Dropdown} className="nav-link-custom">
                      <UserProfileDropdown />
                    </Nav.Link>
                  </>
                ) : (
                  <>
                    <Nav.Link as={Link} to="/about_us" className="nav-link-custom">
                      About Us
                    </Nav.Link>
                    <Link to="/login" className="cta-button" style={{ textDecoration: "none" }}>
                      Get Started →
                    </Link>
                  </>
                )}
              </Nav>
            </Offcanvas.Body>
          </Navbar.Offcanvas>
        </Container>
      </Navbar>
    </>
  );
};

export default Header;
