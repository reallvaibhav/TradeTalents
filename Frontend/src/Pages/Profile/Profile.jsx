import React from "react";
import "./Profile.css";
import Box from "./Box";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../../util/UserContext";
import { toast } from "react-toastify";
import axios from "axios";
import Spinner from "react-bootstrap/Spinner";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaLink } from "react-icons/fa";

const Profile = () => {
  const { user, setUser, isDemo } = useUser();
  const [profileUser, setProfileUser] = useState(null);
  const { username } = useParams();
  const [loading, setLoading] = useState(true);
  const [connectLoading, setConnectLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");
  const navigate = useNavigate();

  useEffect(() => {


    const getUser = async () => {
      setLoading(true);
      if (isDemo) {
        const u = JSON.parse(localStorage.getItem("userInfo"));
        const demoUserToView = {
           _id: "demo_id",
           name: username === u.username ? u.name : username,
           username: username,
           bio: "This is a demo profile.",
           rating: 5,
           status: "Connect",
           skillsProficientAt: ["React", "JavaScript", "HTML", "CSS"],
           skillsToLearn: ["Node.js", "Python"],
           picture: `https://ui-avatars.com/api/?name=${username}&background=random`,
           education: [{ institution: "Demo University", startDate: "2020-01-01", endDate: "2024-01-01", degree: "B.S. CS" }],
           projects: [{ title: "Demo Project", startDate: "2023-01-01", endDate: "2023-12-01", description: "Built a demo app.", techStack: ["React"] }]
        };
        setProfileUser(demoUserToView);
        setBioText(demoUserToView.bio);
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`/user/registered/getDetails/${username}`);
        console.log(data.data);
        setProfileUser(data.data);
        setBioText(data.data.bio || "");
      } catch (error) {
        console.log(error);
        if (error?.response?.data?.message) {
          toast.error(error.response.data.message);
          if (error.response.data.message === "Please Login") {
            localStorage.removeItem("userInfo");
            setUser(null);
            await axios.get("/auth/logout");
            navigate("/login");
          }
        }
      } finally {
        setLoading(false);
      }
    };
    getUser();
  }, [username]);

  const convertDate = (dateTimeString) => {
    const date = new Date(dateTimeString);
    const formattedDate = date.toLocaleDateString("en-US", { month: "2-digit", year: "numeric" }).replace("/", "-");
    return formattedDate;
  };

  const connectHandler = async () => {


    if (isDemo) {
       toast.success("Demo Request Sent Successfully!");
       setProfileUser((prevState) => ({ ...prevState, status: "Pending" }));
       return;
    }

    // Gate removed to allow free connecting
    console.log("Connect");
    try {
      setConnectLoading(true);
      const { data } = await axios.post(`/request/create`, {
        receiverID: profileUser._id,
      });

      console.log(data);
      toast.success(data.message);
      setProfileUser((prevState) => {
        return {
          ...prevState,
          status: "Pending",
        };
      });
    } catch (error) {
      console.log(error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
        if (error.response.data.message === "Please Login") {
          localStorage.removeItem("userInfo");
          setUser(null);
          await axios.get("/auth/logout");
          navigate("/login");
        }
      }
    } finally {
      setConnectLoading(false);
    }
  };

  const messageHandler = async () => {
    if (isDemo) {
      // In demo mode, use userId as chatId and pass other data
      const other = { userId: profileUser._id, name: profileUser.name, username: profileUser.username, picture: profileUser.picture };
      navigate(`/chats?chatId=${profileUser._id}`, { state: { other, chatId: profileUser._id } });
      return;
    }

    const other = { userId: profileUser._id, name: profileUser.name, username: profileUser.username, picture: profileUser.picture };
    try {
      setMessageLoading(true);
      
      // Try to find or create a chat with this user
      const { data } = await axios.post(`/chat/access`, {
        userId: profileUser._id,
      });

      const resp = data || {};
      const chatId = resp?.data?._id || resp?._id || resp?.chat?._id || null;
      if (chatId) {
        navigate(`/chats?chatId=${chatId}`, { state: { other, chatId } });
      } else {
        navigate("/chats", { state: { other } });
      }
    } catch (error) {
      console.log(error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
        if (error.response.data.message === "Please Login") {
          localStorage.removeItem("userInfo");
          setUser(null);
          await axios.get("/auth/logout");
          navigate("/login");
        }
      } else {
        // Still navigate to chats with the other user's info so the correct chat opens
        navigate("/chats", { state: { other } });
      }
    } finally {
      setMessageLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <div className="container" style={{ minHeight: "86vh" }}>
        {loading ? (
          <div className="row d-flex justify-content-center align-items-center" style={{ height: "50vh" }}>
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <>
            <div className="profile-box">
              <div className="left-div">
                {/* Profile Photo */}
                <div className="profile-photo">
                  <img src={profileUser?.picture} alt="Profile" />
                </div>
                {/* Name */}
                <div className="misc">
                  <h1 className="profile-name" style={{ marginLeft: "2rem" }}>
                    {profileUser?.name}
                  </h1>
                  {/* Rating */}
                  <div className="rating" style={{ marginLeft: "2rem" }}>
                    {/* Rating stars */}
                    <span className="rating-stars">
                      {profileUser?.rating
                        ? Array.from({ length: profileUser.rating }, (_, index) => <span key={index}>⭐</span>)
                        : "⭐⭐⭐⭐⭐"}
                    </span>
                    {/* Rating out of 5 */}
                    <span className="rating-value">{profileUser?.rating ? profileUser?.rating : "5"}</span>
                  </div>
                  {/* Connect and Report Buttons */}
                  {
                    // If the user is the same as the logged in user, don't show the connect and report buttons
                    user?.username !== username && (
                      <div className="buttons">
                        <button
                          className="connect-button"
                          onClick={profileUser?.status === "Connect" ? connectHandler : undefined}
                        >
                          {connectLoading ? (
                            <>
                              <Spinner animation="border" variant="light" size="sm" style={{ marginRight: "0.5rem" }} />
                            </>
                          ) : (
                            profileUser?.status
                          )}
                        </button>
                        <button
                          className="connect-button"
                          style={{ marginLeft: "10px", backgroundColor: "var(--primary)", cursor: "pointer", border: "none", color: "white" }}
                          onClick={messageHandler}
                          disabled={messageLoading}
                        >
                          {messageLoading ? (
                            <>
                              <Spinner animation="border" variant="light" size="sm" style={{ marginRight: "0.5rem" }} />
                            </>
                          ) : (
                            "Message"
                          )}
                        </button>
                        <Link to={`/report/${profileUser.username}`}>
                          <button className="report-button">Report</button>
                        </Link>
                        <Link to={`/rating/${profileUser.username}`}>
                          <button className="report-button bg-success">Rate</button>
                        </Link>
                      </div>
                    )
                  }
                </div>
              </div>
              <div className="edit-links">
                {user.username === username && (
                  <Link to="/edit-profile">
                    <button className="edit-button">Edit Profile</button>
                  </Link>
                )}

                {/* Portfolio Links */}
                <div className="portfolio-links">
                  <a
                    href={profileUser?.githubLink ? profileUser.githubLink : "#"}
                    target={profileUser?.githubLink ? "_blank" : "_self"}
                    className="portfolio-link"
                    title="GitHub"
                  >
                    <FaGithub className="link" size={24} />
                  </a>
                  <a
                    href={profileUser?.linkedinLink ? profileUser.linkedinLink : "#"}
                    target={profileUser?.linkedinLink ? "_blank" : "_self"}
                    className="portfolio-link"
                    title="LinkedIn"
                  >
                    <FaLinkedin className="link" size={24} />
                  </a>
                  <a
                    href={profileUser?.portfolioLink ? profileUser.portfolioLink : "#"}
                    target={profileUser?.portfolioLink ? "_blank" : "_self"}
                    className="portfolio-link"
                    title="Portfolio"
                  >
                    <FaLink className="link" size={24} />
                  </a>
                </div>
              </div>
            </div>

            {/* Bio */}
            <h2>Bio {user.username === username && <span style={{ fontSize: "0.8em", color: "var(--text-muted)", cursor: "pointer", marginLeft: "10px" }} onClick={() => setEditingBio(!editingBio)}>({editingBio ? "Done" : "Edit"})</span>}</h2>
            {editingBio && user.username === username ? (
              <textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                placeholder="Write your bio here..."
                className="bio-textarea"
                rows="4"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--glass-border)",
                  backgroundColor: "rgba(17, 17, 24, 0.8)",
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "1rem",
                  marginBottom: "10px",
                  resize: "vertical"
                }}
              />
            ) : (
              <p className="bio">{bioText || "No bio added yet"}</p>
            )}

            {/* Skills */}
            <div className="skills">
              <h2>Skills Proficient At</h2>
              {/* Render skill boxes here */}
              <div className="skill-boxes">
                {profileUser?.skillsProficientAt.map((skill, index) => (
                  <div className="skill-box" style={{ fontSize: "16px" }} key={index}>
                    {skill}
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div className="education">
              <h2>Education</h2>

              <div className="education-boxes">
                {/* Render education boxes here */}
                {profileUser &&
                  profileUser?.education &&
                  profileUser?.education.map((edu, index) => (
                    <Box
                      key={index}
                      head={edu?.institution}
                      date={convertDate(edu?.startDate) + " - " + convertDate(edu?.endDate)}
                      spec={edu?.degree}
                      desc={edu?.description}
                      score={edu?.score}
                    />
                  ))}
              </div>
            </div>

            {/* Projects */}
            {profileUser?.projects && profileUser?.projects.length > 0 && (
              <div className="projects">
                <h2>Projects</h2>

                <div className="project-boxes">
                  {
                    // Render project boxes here
                    profileUser &&
                      profileUser?.projects &&
                      profileUser?.projects.map((project, index) => (
                        <Box
                          key={index}
                          head={project?.title}
                          date={convertDate(project?.startDate) + " - " + convertDate(project?.endDate)}
                          desc={project?.description}
                          skills={project?.techStack}
                        />
                      ))
                  }

                  {/* Render project boxes here */}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
