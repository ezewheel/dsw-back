import { Router } from "express";
import {
  followUser,
  getFollowers,
  getFollowing,
  isFollowing,
  unfollowUser,
} from "./follow.controller.js";
import { UserIdParamsDTO } from "../user/user.dto.js";
import { ReviewsPageQueryDTO } from "../interaction/interaction.dto.js";
import { validateDTO } from "../shared/middlewares/validate-dto.middleware.js";
import { requireAuth } from "../shared/middlewares/require-auth.middleware.js";

const router = Router();

router.get(
  "/:id/followers",
  validateDTO(UserIdParamsDTO, "params"),
  validateDTO(ReviewsPageQueryDTO, "query"),
  getFollowers,
);
router.get(
  "/:id/following",
  validateDTO(UserIdParamsDTO, "params"),
  validateDTO(ReviewsPageQueryDTO, "query"),
  getFollowing,
);
router.get(
  "/:id",
  requireAuth,
  validateDTO(UserIdParamsDTO, "params"),
  isFollowing,
);
router.post(
  "/:id",
  requireAuth,
  validateDTO(UserIdParamsDTO, "params"),
  followUser,
);
router.delete(
  "/:id",
  requireAuth,
  validateDTO(UserIdParamsDTO, "params"),
  unfollowUser,
);

export default router;
