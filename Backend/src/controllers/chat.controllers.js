import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Chat } from "../models/chat.model.js";
import { UnRegisteredUser } from "../models/unRegisteredUser.model.js";
import { generateJWTToken_username } from "../utils/generateJWTToken.js";

// Find or create a 1-on-1 chat between the logged-in user and the target userId
export const accessChat = asyncHandler(async (req, res) => {
  console.log("\n******** Inside accessChat Controller function ********");

  const { userId } = req.body;

  if (!userId) {
    throw new ApiError(400, "userId is required");
  }

  // Look for an existing 1-on-1 chat between these two users
  let chat = await Chat.findOne({
    users: { $all: [req.user._id, userId], $size: 2 },
  })
    .populate("users", "username name picture")
    .populate("latestMessage");

  if (chat) {
    console.log("Existing chat found:", chat._id);
    return res.status(200).json(new ApiResponse(200, chat, "Chat found"));
  }

  // No existing chat — create a new one
  const newChat = await Chat.create({
    users: [req.user._id, userId],
  });

  const fullChat = await Chat.findById(newChat._id).populate("users", "username name picture");

  console.log("New chat created:", fullChat._id);
  return res.status(200).json(new ApiResponse(200, fullChat, "Chat created successfully"));
});

export const createChat = asyncHandler(async (req, res) => {
  console.log("\n******** Inside createChat Controller function ********");

  const { users } = req.body;
  //   console.log("Body: ", req.body);

  if (users.length === 0) {
    throw new ApiError(400, "Please provide all the details");
  }

  const chat = await Chat.create({
    users: users,
  });

  if (!chat) {
    throw new ApiError(500, "Error creating chat");
  }

  return res.status(200).json(new ApiResponse(200, chat, "Chat created successfully"));
});

export const getChats = asyncHandler(async (req, res) => {
  console.log("\n******** Inside getChat Controller function ********");

  const userId = req.user._id;
  // console.log("User ID: ", userId);

  //   find all the chats where inside user array userId is present
  const chats = await Chat.find({ users: userId })
    .populate("users", "username name picture")
    .populate("latestMessage")
    .sort({ updatedAt: -1 });

  if (!chats) {
    throw new ApiError(500, "Error fetching chats");
  }

  return res.status(200).json(new ApiResponse(200, chats, "Chats fetched successfully"));
});
