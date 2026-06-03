import { generateJWTToken_email, generateJWTToken_username } from "../utils/generateJWTToken.js";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User } from "../models/user.model.js";
import { UnRegisteredUser } from "../models/unRegisteredUser.model.js";
import crypto from "crypto";
import dotenv from "dotenv";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

dotenv.config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      done(null, profile);
    }
  )
);

export const googleAuthHandler = passport.authenticate("google", {
  scope: ["profile", "email"],
  session: false,
});

export const googleAuthCallback = passport.authenticate("google", {
  failureRedirect: "http://localhost:5173/login",
  session: false,
});

export const handleGoogleLoginCallback = asyncHandler(async (req, res) => {
  const userEmail = req.user.emails && req.user.emails[0] ? req.user.emails[0].value : req.user._json.email;
  const userName = req.user.displayName || req.user._json.name;
  const userPic = (req.user.photos && req.user.photos[0]) ? req.user.photos[0].value : req.user._json.picture;

  const existingUser = await User.findOne({ email: userEmail });

  if (existingUser) {
    const jwtToken = generateJWTToken_username(existingUser);
    const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    res.cookie("accessToken", jwtToken, { httpOnly: true, expires: expiryDate, secure: false, sameSite: "lax" });
    return res.redirect(`http://localhost:5173/discover`);
  }

  const emailPrefix = userEmail ? userEmail.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_") : "user";
  const autoUsername = emailPrefix + "_" + Date.now().toString(36) + "_" + crypto.randomBytes(3).toString("hex");

  let newUser;
  try {
    newUser = await User.create({
      name: userName || "Google User",
      email: userEmail || `${autoUsername}@placeholder.com`,
      username: autoUsername,
      picture: userPic || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToK4qEfbnd-RN82wdL2awn_PMviy_pelocqQ",
      skillsProficientAt: [],
      skillsToLearn: [],
      education: [],
      bio: "",
      projects: [],
    });
  } catch (dbErr) {
    console.error("Error creating new Google user in DB:", dbErr);
    return res.redirect("http://localhost:5173/login?error=db_creation_failed");
  }

  // Clean up any leftover unregistered entry
  try {
    await UnRegisteredUser.findOneAndDelete({ email: newUser.email });
  } catch (err) {
    console.error("Error deleting unregistered user:", err);
  }

  const jwtToken = generateJWTToken_username(newUser);
  const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  res.cookie("accessToken", jwtToken, { httpOnly: true, expires: expiryDate, secure: false, sameSite: "lax" });
  return res.redirect("http://localhost:5173/discover");
});

export const handleLogout = (req, res) => {
  res.clearCookie("accessToken");
  return res.status(200).json(new ApiResponse(200, null, "User logged out successfully"));
};
