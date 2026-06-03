import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../util/UserContext";
import "./ProfilePrompt.css";

const ProfilePrompt = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Don't show if user already dismissed it this session
    const dismissed = sessionStorage.getItem("profilePromptDismissed");
    if (dismissed) return;

    // Check if profile is incomplete (no skills set)
    const isIncomplete =
      !user.skillsProficientAt?.length || !user.skillsToLearn?.length || !user.bio;

    if (!isIncomplete) return;

    // Show prompt after 10 seconds
    const timer = setTimeout(() => {
      setShow(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, [user]);

  const handleDismiss = () => {
    setShow(false);
    sessionStorage.setItem("profilePromptDismissed", "true");
  };

  const handleComplete = () => {
    setShow(false);
    navigate("/edit-profile");
  };

  if (!show) return null;

  return (
    <div className="profile-prompt-overlay" onClick={handleDismiss}>
      <div className="profile-prompt-modal" onClick={(e) => e.stopPropagation()}>
        <button className="profile-prompt-close" onClick={handleDismiss}>
          &times;
        </button>
        <div className="profile-prompt-icon">✨</div>
        <h3 className="profile-prompt-title">Complete Your Profile</h3>
        <p className="profile-prompt-text">
          Adding your skills and bio helps others find you and makes swapping easier. It only takes 2 minutes!
        </p>
        <div className="profile-prompt-actions">
          <button className="profile-prompt-btn-primary" onClick={handleComplete}>
            Complete Now
          </button>
          <button className="profile-prompt-btn-ghost" onClick={handleDismiss}>
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePrompt;
