import { orm } from "../shared/db/orm.js";
import { HttpError, violatesUniqueIndex } from "../shared/errors.js";
import { User } from "../user/user.entity.js";
import type { UserSummary } from "../user/user.types.js";
import type { Page } from "../interaction/interaction.types.js";
import { Follow, FOLLOW_UNIQUE_INDEX } from "./follow.entity.js";

type FollowListInput = {
  id: string;
  page: number;
  pageSize: number;
};

type FollowInput = {
  follower: User;
  id: string;
};

export async function getFollowers(
  input: FollowListInput,
): Promise<Page<UserSummary>> {
  const user = await findVisibleUser(input.id);
  return findFollowPage({ followed: user }, "follower", input);
}

export async function getFollowing(
  input: FollowListInput,
): Promise<Page<UserSummary>> {
  const user = await findVisibleUser(input.id);
  return findFollowPage({ follower: user }, "followed", input);
}

export async function isFollowing(
  input: FollowInput,
): Promise<{ isFollowing: boolean }> {
  const count = await orm.em.count(Follow, {
    follower: input.follower,
    followed: Number(input.id),
  });
  return { isFollowing: count > 0 };
}

export async function followUser(input: FollowInput): Promise<void> {
  const { follower } = input;

  if (follower.id === Number(input.id)) {
    throw new HttpError(400, "No podés seguirte a vos mismo");
  }

  const followed = await findVisibleUser(input.id);

  if (await orm.em.count(Follow, { follower, followed })) return;

  orm.em.create(Follow, { follower, followed });
  try {
    await orm.em.flush();
  } catch (err) {
    if (violatesUniqueIndex(err, FOLLOW_UNIQUE_INDEX)) return;
    throw err;
  }
  await refreshFollowStats(follower);
  await refreshFollowStats(followed);
}

export async function unfollowUser(input: FollowInput): Promise<void> {
  const follow = await orm.em.findOne(
    Follow,
    { follower: input.follower, followed: Number(input.id) },
    { populate: ["followed"] },
  );

  if (!follow) {
    throw new HttpError(404, "No seguís a este usuario");
  }

  await orm.em.remove(follow).flush();
  await refreshFollowStats(input.follower);
  await refreshFollowStats(follow.followed);
}

export async function deleteAllFollows(user: User): Promise<void> {
  const follows = await orm.em.find(
    Follow,
    { $or: [{ follower: user }, { followed: user }] },
    { populate: ["follower", "followed"] },
  );
  const affectedUsers = new Set(
    follows.flatMap(({ follower, followed }) => [follower, followed]),
  );

  await orm.em.remove(follows).flush();

  for (const affectedUser of affectedUsers) {
    await refreshFollowStats(affectedUser);
  }
}

async function findFollowPage(
  where: { follower: User } | { followed: User },
  listed: "follower" | "followed",
  { page, pageSize }: FollowListInput,
): Promise<Page<UserSummary>> {
  const [follows, total] = await orm.em.findAndCount(Follow, where, {
    populate: [listed],
    orderBy: { followedAt: "DESC" },
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  return {
    items: follows.map((follow) => ({
      id: follow[listed].id,
      nickname: follow[listed].nickname,
    })),
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}

async function findVisibleUser(id: string): Promise<User> {
  const user = await orm.em.findOne(User, { id: Number(id), bannedAt: null });

  if (!user) {
    throw new HttpError(404, "Usuario no encontrado");
  }

  return user;
}

async function refreshFollowStats(user: User): Promise<void> {
  user.followers = await orm.em.count(Follow, { followed: user });
  user.following = await orm.em.count(Follow, { follower: user });
  await orm.em.flush();
}
