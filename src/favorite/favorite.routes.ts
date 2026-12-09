import { Router } from "express";
import { UserFavoritesQueryDTO } from "./favorite.dto.js";
import {
  getUserFavorites,
  isFavorite,
  addFavorite,
  removeFavorite,
} from "./favorite.controller.js";
import { UserIdParamsDTO } from "../user/user.dto.js";
import { EntityReviewsParamsDTO } from "../interaction/interaction.dto.js";
import { validateDTO } from "../shared/middlewares/validate-dto.middleware.js";
import { requireAuth } from "../shared/middlewares/require-auth.middleware.js";

const router = Router();

router.get(
  "/user/:id",
  validateDTO(UserIdParamsDTO, "params"),
  validateDTO(UserFavoritesQueryDTO, "query"),
  getUserFavorites,
);
router.get(
  "/:type/:id",
  requireAuth,
  validateDTO(EntityReviewsParamsDTO, "params"),
  isFavorite,
);
router.post(
  "/:type/:id",
  requireAuth,
  validateDTO(EntityReviewsParamsDTO, "params"),
  addFavorite,
);
router.delete(
  "/:type/:id",
  requireAuth,
  validateDTO(EntityReviewsParamsDTO, "params"),
  removeFavorite,
);

export default router;
