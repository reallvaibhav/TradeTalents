import React, { useState } from "react";
import "./Rating.css"; // Assuming your CSS styles are defined in styles.css
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { useUser } from "../../util/UserContext";
import { Spinner } from "react-bootstrap";

const Rating = () => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const { user, setUser, isDemo } = useUser();
  const [loading, setLoading] = useState(false);

  const handleStarClick = (starValue) => {
    setRating(starValue);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Handle form submission here, e.g., sending data to a server
    console.log("Rating:", rating);
    console.log("Review:", review);
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (review.trim() === "") {
      toast.error("Please enter a review");
      return;
    }
    // Assuming you have a backend API endpoint to handle the form data
    try {
      setLoading(true);
      if (isDemo) {
        toast.success("Demo rating submitted successfully!");
        setRating(0);
        setReview("");
        setLoading(false);
        return;
      }
      const { data } = await axios.post(`/rating/rateUser`, {
        rating: rating,
        description: review,
        username: user.username,
      });
      console.log(data);
      toast.success(data.message);
      setRating(0);
      setReview("");
    } catch (error) {
      console.error(error);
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

  return (
    <div className="rating-form-container">
      <div className="inner-container glass-panel">
        <div className="rating-header">
          <h2>Leave a Review</h2>
          <p>Share your experience with this user to help the community.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="rating-review">
            <div className="star-rating">
              <p>Rate your experience out of 5 stars:</p>
              <div className="stars-wrapper">
                {[1, 2, 3, 4, 5].map((value) => (
                  <span
                    key={value}
                    className={value <= rating ? "star filled" : "star"}
                    onClick={() => handleStarClick(value)}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            <div className="review-input-wrapper">
              <textarea
                placeholder="What did you think of working with them?..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="review-input"
                rows="5"
              ></textarea>
            </div>
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? <Spinner size="sm" animation="border" /> : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Rating;
