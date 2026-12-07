import type { Request, Response } from "express";
import {
  followUser as followUserService,
  getFollowers as getFollowersService,
  getFollowing as getFollowingService,
  isFollowing as isFollowingService,
  unfollowUser as unfollowUserService,
} from "./follow.service.js";
import type { ReviewsPageQueryDTO } from "../interaction/interaction.dto.js";
import type { UserIdParamsDTO } from "../user/user.dto.js";

export async function getFollowers(req: Request, res: Response) {
  const { id } = req.params as unknown as UserIdParamsDTO;
  const { page, pageSize } = req.query as unknown as ReviewsPageQueryDTO;
  res.json(await getFollowersService({ id, page, pageSize }));
}

export async function getFollowing(req: Request, res: Response) {
  const { id } = req.params as unknown as UserIdParamsDTO;
  const { page, pageSize } = req.query as unknown as ReviewsPageQueryDTO;
  res.json(await getFollowingService({ id, page, pageSize }));
}

export async function isFollowing(req: Request, res: Response) {
  const { id } = req.params as unknown as UserIdParamsDTO;
  res.json(await isFollowingService({ follower: req.user!, id }));
}

export async function followUser(req: Request, res: Response) {
  const { id } = req.params as unknown as UserIdParamsDTO;
  await followUserService({ follower: req.user!, id });
  res.status(204).end();
}

export async function unfollowUser(req: Request, res: Response) {
  const { id } = req.params as unknown as UserIdParamsDTO;
  await unfollowUserService({ follower: req.user!, id });
  res.status(204).end();
}
