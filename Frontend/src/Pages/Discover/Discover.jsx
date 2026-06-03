import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../util/UserContext";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { NavLink } from "react-router-dom";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Form from "react-bootstrap/Form";
import FormControl from "react-bootstrap/FormControl";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import ProfileCard from "./ProfileCard";
import "./Discover.css";
import Search from "./Search";
import Spinner from "react-bootstrap/Spinner";

const Discover = () => {
  const navigate = useNavigate();

  const { user, setUser } = useUser();

  const [loading, setLoading] = useState(false);

  const [discoverUsers, setDiscoverUsers] = useState([]);

  const [webDevUsers, setWebDevUsers] = useState([]);

  const [mlUsers, setMlUsers] = useState([]);

  const [otherUsers, setOtherUsers] = useState([]);

  const [trendingSkills, setTrendingSkills] = useState([
    { name: "React", count: 324, searches: "2,540 searches" },
    { name: "Node.js", count: 298, searches: "2,180 searches" },
    { name: "Python", count: 287, searches: "2,050 searches" },
    { name: "TypeScript", count: 265, searches: "1,890 searches" },
    { name: "AWS", count: 243, searches: "1,760 searches" },
    { name: "Docker", count: 218, searches: "1,620 searches" },
    { name: "Kubernetes", count: 195, searches: "1,490 searches" },
    { name: "Machine Learning", count: 178, searches: "1,340 searches" },
    { name: "Vue.js", count: 165, searches: "1,200 searches" },
    { name: "GraphQL", count: 152, searches: "1,050 searches" },
    { name: "MongoDB", count: 148, searches: "980 searches" },
    { name: "DevOps", count: 142, searches: "890 searches" },
  ]);

  const isProfileComplete = () => {
    if (!user) return false;
    // Check if key profile fields are filled
    return user.bio && user.bio.trim().length > 0 && user.skillsProficientAt && user.skillsProficientAt.length > 0;
  };

  useEffect(() => {
    const isDemoMode = () => {
      const userInfoStr = localStorage.getItem("userInfo");
      if (userInfoStr) {
        try {
          const u = JSON.parse(userInfoStr);
          return u.isDemo;
        } catch(e) {}
      }
      return false;
    };

    const getUser = async () => {
      if (isDemoMode()) {
        const u = JSON.parse(localStorage.getItem("userInfo"));
        setUser(u);
        return;
      }
      try {
        setLoading(true);
        const { data } = await axios.get(`/user/registered/getDetails`);
        console.log(data.data);
        setUser(data.data);
        localStorage.setItem("userInfo", JSON.stringify(data.data));
      } catch (error) {
        console.log(error);
        if (error?.response?.data?.message) {
          toast.error(error.response.data.message);
        }
        localStorage.removeItem("userInfo");
        setUser(null);
        await axios.get("/auth/logout");
        navigate("/login");
      }
    };
    const getDiscoverUsers = async () => {
      if (isDemoMode()) {
        const forYouProfiles = [
           { _id: "jess_smith", name: "Jessica Smith", username: "jess_smith", bio: "UX/UI Designer turning coffee into aesthetic interfaces.", skillsProficientAt: ["Figma", "UI Design", "CSS"], picture: "https://ui-avatars.com/api/?name=Jessica+Smith&background=random" },
           { _id: "rahul_g", name: "Rahul Gupta", username: "rahul_g", bio: "Full-stack dev focusing on MERN stack and modern architectures.", skillsProficientAt: ["React", "Node.js", "MongoDB"], picture: "https://ui-avatars.com/api/?name=Rahul+Gupta&background=random" },
           { _id: "emma_w", name: "Emma Watson", username: "emma_w", bio: "Data enthusiast. Always exploring datasets and machine learning algorithms.", skillsProficientAt: ["Python", "Pandas", "SQL"], picture: "https://ui-avatars.com/api/?name=Emma+Watson&background=random" },
           { _id: "carlos_r", name: "Carlos Ray", username: "carlos_r", bio: "Mobile app developer solving real-world problems.", skillsProficientAt: ["Flutter", "Dart", "Firebase"], picture: "https://ui-avatars.com/api/?name=Carlos+Ray&background=random" },
           { _id: "kim_lee", name: "Kim Lee", username: "kim_lee", bio: "Game dev building the next big indie hit.", skillsProficientAt: ["Unity", "C#", "Blender"], picture: "https://ui-avatars.com/api/?name=Kim+Lee&background=random" },
           { _id: "omar_f", name: "Omar Farooq", username: "omar_f", bio: "Cloud architect, specializing in scalable infra.", skillsProficientAt: ["AWS", "Docker", "Kubernetes"], picture: "https://ui-avatars.com/api/?name=Omar+Farooq&background=random" },
           { _id: "chloe_a", name: "Chloe Adams", username: "chloe_a", bio: "Blockchain dev excited about Web3.", skillsProficientAt: ["Solidity", "Ethereum", "Web3.js"], picture: "https://ui-avatars.com/api/?name=Chloe+Adams&background=random" },
           { _id: "aarav_p", name: "Aarav Patel", username: "aarav_p", bio: "DevOps engineer constantly automating the boring stuff.", skillsProficientAt: ["CI/CD", "Linux", "Ansible"], picture: "https://ui-avatars.com/api/?name=Aarav+Patel&background=random" },
           { _id: "mia_wong", name: "Mia Wong", username: "mia_wong", bio: "Cybersecurity specialist keeping things safe.", skillsProficientAt: ["Pen Testing", "Network Sec", "Python"], picture: "https://ui-avatars.com/api/?name=Mia+Wong&background=random" },
           { name: "Leo Martinez", username: "leo_m", bio: "Creative technologist blending art and code.", skillsProficientAt: ["Three.js", "WebGL", "Processing"], picture: "https://ui-avatars.com/api/?name=Leo+Martinez&background=random" }
        ];

        const webDevProfiles = [
           { name: "David Johnson", username: "david_j", bio: "Frontend wizard. Let's build cool things!", skillsProficientAt: ["Next.js", "TailwindCSS", "TypeScript"], picture: "https://ui-avatars.com/api/?name=David+Johnson&background=random" },
           { name: "Sarah Lee", username: "sarah_l", bio: "Backend guru exploring modern frameworks.", skillsProficientAt: ["Express", "PostgreSQL", "GraphQL"], picture: "https://ui-avatars.com/api/?name=Sarah+Lee&background=random" },
           { name: "Michael Chen", username: "mike_c", bio: "Web accessibility advocate and semantic HTML lover.", skillsProficientAt: ["HTML5", "A11y", "Vue.js"], picture: "https://ui-avatars.com/api/?name=Michael+Chen&background=random" },
           { name: "Priya Sharma", username: "priya_s", bio: "SaaS builder scaling apps to millions of hits.", skillsProficientAt: ["React", "AWS", "DynamoDB"], picture: "https://ui-avatars.com/api/?name=Priya+Sharma&background=random" },
           { name: "Lucas Costa", username: "lucas_c", bio: "API architect. I make data flow smoothly.", skillsProficientAt: ["Node.js", "REST APIs", "Redis"], picture: "https://ui-avatars.com/api/?name=Lucas+Costa&background=random" },
           { name: "Nina Brown", username: "nina_b", bio: "E-commerce dev crafting fast shopping experiences.", skillsProficientAt: ["Shopify", "React", "Stripe API"], picture: "https://ui-avatars.com/api/?name=Nina+Brown&background=random" },
           { name: "Ahmed Khan", username: "ahmed_k", bio: "Web performance nerd shaving off milliseconds.", skillsProficientAt: ["Web Vitals", "Webpack", "Edge Compute"], picture: "https://ui-avatars.com/api/?name=Ahmed+Khan&background=random" },
           { name: "Julia Ross", username: "julia_r", bio: "Full-stack creator looking for a co-founder.", skillsProficientAt: ["Ruby on Rails", "Stimulus", "Turbo"], picture: "https://ui-avatars.com/api/?name=Julia+Ross&background=random" },
           { name: "Wei Zhang", username: "wei_z", bio: "Browser extension dev pushing bounds.", skillsProficientAt: ["JavaScript", "Chrome APIs", "CSS3"], picture: "https://ui-avatars.com/api/?name=Wei+Zhang&background=random" },
           { name: "Ethan Hunt", username: "ethan_h", bio: "Building tools for developers.", skillsProficientAt: ["Go", "Vue.js", "PostgreSQL"], picture: "https://ui-avatars.com/api/?name=Ethan+Hunt&background=random" }
        ];

        const mlProfiles = [
           { name: "Dr. AI", username: "dr_ai", bio: "Deep Learning researcher building the future.", skillsProficientAt: ["TensorFlow", "PyTorch", "NLP"], picture: "https://ui-avatars.com/api/?name=Dr+AI&background=random" },
           { name: "Anna Data", username: "anna_data", bio: "Predictive modeling and statistical analysis magic.", skillsProficientAt: ["Scikit-Learn", "R", "Stats"], picture: "https://ui-avatars.com/api/?name=Anna+Data&background=random" },
           { name: "Chris Vision", username: "chris_cv", bio: "Computer Vision is my superpower! Let's recognize images.", skillsProficientAt: ["OpenCV", "CNNs", "Python"], picture: "https://ui-avatars.com/api/?name=Chris+Vision&background=random" },
           { name: "Sofia Silva", username: "sofia_s", bio: "Generative AI enthusiast tweaking LLMs day and night.", skillsProficientAt: ["Transformers", "HuggingFace", "GenAI"], picture: "https://ui-avatars.com/api/?name=Sofia+Silva&background=random" },
           { name: "Kenzo Ito", username: "kenzo_i", bio: "Reinforcement learning for game AI and robotics.", skillsProficientAt: ["RL Algorithms", "Gymnasium", "Stable Baselines"], picture: "https://ui-avatars.com/api/?name=Kenzo+Ito&background=random" },
           { name: "Zoe Clarke", username: "zoe_c", bio: "Making sense of messy datasets to find gold.", skillsProficientAt: ["Data Cleaning", "Pandas", "Matplotlib"], picture: "https://ui-avatars.com/api/?name=Zoe+Clarke&background=random" },
           { name: "Marcus Webb", username: "marcus_w", bio: "Deploying ML models to high-throughput production.", skillsProficientAt: ["MLOps", "FastAPI", "TorchServe"], picture: "https://ui-avatars.com/api/?name=Marcus+Webb&background=random" },
           { name: "Yuki Tanaka", username: "yuki_t", bio: "Audio and speech recognition specialist.", skillsProficientAt: ["Whisper", "Librosa", "Audio ML"], picture: "https://ui-avatars.com/api/?name=Yuki+Tanaka&background=random" },
           { name: "Isabella Cruz", username: "bella_c", bio: "Building recommendation engines that actually work.", skillsProficientAt: ["Collaborative Filtering", "Spark", "Scala"], picture: "https://ui-avatars.com/api/?name=Isabella+Cruz&background=random" },
           { name: "Felix Baum", username: "felix_b", bio: "Exploring the math behind neural networks.", skillsProficientAt: ["Mathematics", "JAX", "Research"], picture: "https://ui-avatars.com/api/?name=Felix+Baum&background=random" }
        ];

        const otherProfiles = [
           { name: "Alex Maker", username: "alex_maker", bio: "Hardware hacker, 3D printing enthusiast.", skillsProficientAt: ["Arduino", "AutoCAD", "IoT"], picture: "https://ui-avatars.com/api/?name=Alex+Maker&background=random" },
           { name: "Sophia Writer", username: "sophia_w", bio: "Technical writer. I make complex things sound simple.", skillsProficientAt: ["Technical Writing", "Markdown", "SEO"], picture: "https://ui-avatars.com/api/?name=Sophia+Writer&background=random" },
           { name: "Tom Marketer", username: "tom_m", bio: "Digital marketing ninja. Growth strategies only.", skillsProficientAt: ["Google Ads", "Analytics", "Strategy"], picture: "https://ui-avatars.com/api/?name=Tom+Marketer&background=random" },
           { name: "Lisa Manager", username: "lisa_m", bio: "Agile Scrum Master keeping teams unblocked.", skillsProficientAt: ["Scrum", "Jira", "Leadership"], picture: "https://ui-avatars.com/api/?name=Lisa+Manager&background=random" },
           { name: "Evan Design", username: "evan_d", bio: "Graphic designer turned 3D artist.", skillsProficientAt: ["Blender", "Maya", "Photoshop"], picture: "https://ui-avatars.com/api/?name=Evan+Design&background=random" },
           { name: "Olivia Finance", username: "olivia_f", bio: "CPA helping startups manage their burn rates.", skillsProficientAt: ["Accounting", "Excel", "Forecasting"], picture: "https://ui-avatars.com/api/?name=Olivia+Finance&background=random" },
           { name: "Daniel Sales", username: "dan_s", bio: "B2B SaaS sales closer.", skillsProficientAt: ["Cold Calling", "HubSpot", "Negotiation"], picture: "https://ui-avatars.com/api/?name=Daniel+Sales&background=random" },
           { name: "Grace Video", username: "grace_v", bio: "Video editor crafting stories for YouTube.", skillsProficientAt: ["Premiere Pro", "After Effects", "Storytelling"], picture: "https://ui-avatars.com/api/?name=Grace+Video&background=random" },
           { name: "Ivan Support", username: "ivan_s", bio: "Customer success hero. Empathy is key.", skillsProficientAt: ["Zendesk", "Intercom", "Communication"], picture: "https://ui-avatars.com/api/?name=Ivan+Support&background=random" },
           { name: "Chloe Copy", username: "chloe_c", bio: "Copywriter that converts clicks to customers.", skillsProficientAt: ["Copywriting", "Email Marketing", "A/B Testing"], picture: "https://ui-avatars.com/api/?name=Chloe+Copy&background=random" }
        ];

        setDiscoverUsers(forYouProfiles);
        setWebDevUsers(webDevProfiles);
        setMlUsers(mlProfiles);
        setOtherUsers(otherProfiles);
        setLoading(false);
        return;
      }
      try {
        const { data } = await axios.get("/user/discover");
        console.log(data);
        setDiscoverUsers(data.data.forYou);
        setWebDevUsers(data.data.webDev);
        setMlUsers(data.data.ml);
        setOtherUsers(data.data.others);
      } catch (error) {
        console.log(error);
        if (error?.response?.data?.message) {
          toast.error(error.response.data.message);
        }
        localStorage.removeItem("userInfo");
        setUser(null);
        await axios.get("/auth/logout");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    getUser();
    getDiscoverUsers();
  }, []);

  return (
    <>
      <div className="discover-page">
        <div className="content-container">
          <div className="nav-bar">
            <Nav defaultActiveKey="/home" className="flex-column">
              <Nav.Link href="#for-you" className="navlink" id="foryou">
                For You
              </Nav.Link>
              <Nav.Link href="#popular" className="navlink" id="popular1">
                Popular
              </Nav.Link>
              <Nav.Link href="#web-development" className="navlink">
                Web Development
              </Nav.Link>
              <Nav.Link href="#machine-learning" className="navlink">
                Machine Learning
              </Nav.Link>

              <Nav.Link href="#others" className="navlink">
                Others
              </Nav.Link>
            </Nav>
          </div>
          <div className="heading-container">
            {loading ? (
              <div className="container d-flex justify-content-center align-items-center" style={{ height: "50vh" }}>
                <Spinner animation="border" variant="primary" />
              </div>
            ) : (
              <>

                {(!isProfileComplete() || (isProfileComplete() && discoverUsers && discoverUsers.length > 0)) && (
                <>
                <h1
                  id="for-you"
                  style={{
                    fontFamily: "var(--font-hero)",
                    color: "var(--primary)",
                    marginTop: "2rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  For You
                </h1>
                <p style={{
                  color: "var(--text-muted)",
                  fontSize: "0.95rem",
                  marginBottom: "2rem"
                }}>
                  {isProfileComplete() 
                    ? "Discover talented professionals matched to your interests" 
                    : "Build your profile to unlock personalized matches"}
                </p>
                <div className="profile-cards">
                  {isProfileComplete() ? (
                    // Profile Complete - Show recommended users
                    discoverUsers.map((user, index) => (
                      <div key={index}>
                        <ProfileCard
                          profileImageUrl={user?.picture}
                          name={user?.name}
                          rating={user?.rating ? user?.rating : 5}
                          bio={user?.bio}
                          skills={user?.skillsProficientAt}
                          username={user?.username}
                          userId={user?._id}
                        />
                      </div>
                    ))
                  ) : (
                    // Profile Incomplete - Show Most Searched Skills
                    <div style={{ gridColumn: "1 / -1" }}>
                      <div style={{
                        padding: "30px",
                        borderRadius: "16px",
                        background: "linear-gradient(135deg, rgba(30, 10, 62, 0.5), rgba(0, 170, 255, 0.05))",
                        border: "1px solid var(--glass-border)"
                      }}>
                        <h3 style={{ color: "var(--text-primary)", marginBottom: "20px", fontSize: "1.2rem" }}>🔍 Most Searched Skills</h3>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "25px" }}>Explore skills that professionals are actively looking for</p>
                        <div style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                          gap: "15px"
                        }}>
                          {trendingSkills.map((skill, idx) => (
                            <div
                              key={idx}
                              style={{
                                padding: "20px",
                                borderRadius: "12px",
                                background: "rgba(45, 212, 191, 0.08)",
                                border: "1px solid rgba(0, 170, 255, 0.3)",
                                cursor: "pointer",
                                transition: "all 0.3s ease"
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = "rgba(45, 212, 191, 0.15)";
                                e.currentTarget.style.borderColor = "rgba(0, 170, 255, 0.6)";
                                e.currentTarget.style.transform = "translateY(-4px)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = "rgba(45, 212, 191, 0.08)";
                                e.currentTarget.style.borderColor = "rgba(0, 170, 255, 0.3)";
                                e.currentTarget.style.transform = "translateY(0)";
                              }}
                            >
                              <div style={{ color: "var(--text-primary)", fontWeight: "600", marginBottom: "8px", fontSize: "1rem" }}>
                                {skill.name}
                              </div>
                              <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "8px" }}>
                                {skill.searches}
                              </div>
                              <div style={{ color: "#00ff7f", fontSize: "0.8rem", fontWeight: "500" }}>
                                {skill.count} professionals
                              </div>
                            </div>
                          ))}
                        </div>
                        <div style={{ textAlign: "center", marginTop: "30px" }}>
                          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "15px" }}>
                            Complete your profile to see professionals working with these in-demand skills
                          </p>
                          <button 
                            onClick={() => navigate("/edit-profile")}
                            style={{
                              padding: "10px 30px",
                              background: "linear-gradient(135deg, var(--primary), #00aaff)",
                              color: "white",
                              border: "none",
                              borderRadius: "8px",
                              fontSize: "0.95rem",
                              fontWeight: "500",
                              cursor: "pointer",
                              transition: "all 0.3s ease"
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.transform = "translateY(-2px)";
                              e.target.style.boxShadow = "0 8px 20px rgba(0, 170, 255, 0.3)";
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.transform = "translateY(0)";
                              e.target.style.boxShadow = "none";
                            }}
                          >
                            Complete Profile
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                </>
                )}
                <h1
                  id="popular"
                  style={{
                    fontFamily: "var(--font-hero)",
                    color: "var(--primary)",
                    marginTop: "1rem",
                    marginBottom: "3rem",
                  }}
                >
                  Popular
                </h1>
                <h2 id="web-development">Web Development</h2>
                <div className="profile-cards">

                  {webDevUsers && webDevUsers.length > 0 ? (
                    webDevUsers.map((user) => (
                      <ProfileCard
                        profileImageUrl={user?.picture}
                        name={user?.name}
                        rating={4}
                        bio={user?.bio}
                        skills={user?.skillsProficientAt}
                        username={user?.username}
                        userId={user?._id}
                      />
                    ))
                  ) : (
                    <div style={{
                      gridColumn: "1 / -1",
                      textAlign: "center",
                      padding: "60px 20px",
                      borderRadius: "16px",
                      background: "rgba(45, 212, 191, 0.05)",
                      border: "1px solid var(--glass-border)"
                    }}>
                      <h2 style={{ color: "var(--text-muted)", marginBottom: "15px" }}>💻 Web Development Experts</h2>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>Browse and connect with talented developers</p>
                    </div>
                  )}

                </div>
                <h2 id="machine-learning">Machine Learning</h2>
                <div className="profile-cards">
                  {mlUsers && mlUsers.length > 0 ? (
                    mlUsers.map((user) => (
                      <ProfileCard
                        profileImageUrl={user?.picture}
                        name={user?.name}
                        rating={4}
                        bio={user?.bio}
                        skills={user?.skillsProficientAt}
                        username={user?.username}
                        userId={user?._id}
                      />
                    ))
                  ) : (
                    <div style={{
                      gridColumn: "1 / -1",
                      textAlign: "center",
                      padding: "60px 20px",
                      borderRadius: "16px",
                      background: "rgba(45, 212, 191, 0.05)",
                      border: "1px solid var(--glass-border)"
                    }}>
                      <h2 style={{ color: "var(--text-muted)", marginBottom: "15px" }}>🤖 Machine Learning Specialists</h2>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>Connect with data scientists and ML experts</p>
                    </div>
                  )}

                </div>

                <h2 id="others">Others</h2>
                <div className="profile-cards">

                  {otherUsers && otherUsers.length > 0 ? (
                    otherUsers.map((user) => (
                      <ProfileCard
                        profileImageUrl={user?.picture}
                        name={user?.name}
                        rating={4}
                        bio={user?.bio}
                        skills={user?.skillsProficientAt}
                        username={user?.username}
                        userId={user?._id}
                      />
                    ))
                  ) : (
                    <div style={{
                      gridColumn: "1 / -1",
                      textAlign: "center",
                      padding: "60px 20px",
                      borderRadius: "16px",
                      background: "rgba(45, 212, 191, 0.05)",
                      border: "1px solid var(--glass-border)"
                    }}>
                      <h2 style={{ color: "var(--text-muted)", marginBottom: "15px" }}>✨ Other Skills & Talents</h2>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>Explore diverse skills and connect with creative professionals</p>
                    </div>
                  )}


                </div>
                {/* Add more ProfileCard components as needed */}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Discover;
