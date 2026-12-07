import type { Request, Response } from "express";
import {
  getUserFavorites as getUserFavoritesService,
  isFavorite as isFavoriteService,
  addFavorite as addFavoriteService,
  removeFavorite as removeFavoriteService,
} from "./favorite.service.js";
import type { UserFavoritesQueryDTO } from "./favorite.dto.js";
import type { UserIdParamsDTO } from "../user/user.dto.js";
import type { EntityReviewsParamsDTO } from "../interaction/interaction.dto.js";

export async function getUserFavorites(req: Request, res: Response) {
  const { id } = req.params as unknown as UserIdParamsDTO;
  const { type, page, pageSize } =
    req.query as unknown as UserFavoritesQueryDTO;
  res.json(await getUserFavoritesService({ userId: id, type, page, pageSize }));
}

export async function isFavorite(req: Request, res: Response) {
  const { type, id } = req.params as unknown as EntityReviewsParamsDTO;
  res.json(await isFavoriteService({ type, id, user: req.user! }));
}

export async function addFavorite(req: Request, res: Response) {
  const { type, id } = req.params as unknown as EntityReviewsParamsDTO;
  await addFavoriteService({ type, id, user: req.user! });
  res.status(204).end();
}

export async function removeFavorite(req: Request, res: Response) {
  const { type, id } = req.params as unknown as EntityReviewsParamsDTO;
  await removeFavoriteService({ type, id, user: req.user! });
  res.status(204).end();
}
