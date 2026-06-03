import React, { useState } from "react";
import Card from "react-bootstrap/Card";
import "./Card.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Spinner from "react-bootstrap/Spinner";
import { useUser } from "../../util/UserContext";

const ProfileCard = ({ profileImageUrl, bio, name, skills, rating, username, userId }) => {
  const [messageLoading, setMessageLoading] = useState(false);
  const navigate = useNavigate();
  const { isDemo } = useUser();

  const handleMessage = async (e) => {
    e.preventDefault();
    
    try {
      setMessageLoading(true);
      const other = { userId, name, username, picture: profileImageUrl };
      
      // In demo mode, use userId as chatId
      if (isDemo) {
        navigate(`/chats?chatId=${userId}`, { state: { other, chatId: userId } });
        return;
      }
      
      const res = await axios.post(`/chat/access`, { userId: userId });
      const data = res?.data || res;
      const chatId = data?.data?._id || data?._id || data?.chat?._id || null;
      if (chatId) {
        navigate(`/chats?chatId=${chatId}`, { state: { other, chatId } });
      } else {
        // fallback: navigate to chats with recipient info; Chats will create/open chat if needed
        navigate("/chats", { state: { other } });
      }

    } catch (error) {
      console.log(error);
      if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        // Still navigate to chats with the other user's info so the correct chat opens
        navigate("/chats", { state: { other } });
      }
    } finally {
      setMessageLoading(false);
    }
  };

  return (
    <div className="card-container">
      <img className="img-container" src={profileImageUrl} alt="user" />
      <h3 style={{ cursor: "pointer" }} onClick={handleMessage}>{name}</h3>
      <div className="rating-container">
        <span>Rating: {rating}</span>
        <span>⭐</span>
      </div>
      <div className="bio-text">{bio || "No bio available."}</div>
      <div className="prof-buttons">
        <Link to={`/profile/${username}`}>
          <button className="view-btn">View Profile</button>
        </Link>
        <button
          className="view-btn"
          style={{ backgroundColor: "var(--primary)", marginLeft: "8px", border: "none", color: "white" }}
          onClick={handleMessage}
          disabled={messageLoading}
        >
          {messageLoading ? (
            <Spinner animation="border" variant="light" size="sm" />
          ) : (
            "Message"
          )}
        </button>
      </div>
      <div className="profskills">
        <h6>Skills</h6>
        <div className="profskill-boxes">
          {skills && skills.length > 0 ? (
            skills.map((skill, index) => (
              <div key={index} className="profskill-box">
                {skill}
              </div>
            ))
          ) : (
            <div className="profskill-box" style={{opacity: 0.5}}>No skills added</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
