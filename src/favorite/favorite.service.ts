import { orm } from "../shared/db/orm.js";
import { HttpError, violatesUniqueIndex } from "../shared/errors.js";
import { User } from "../user/user.entity.js";
import type {
  MusicalEntityType,
} from "../musical-entity/musical-entity.entity.js";
import {
  findOrCreateEntity,
  getEntitySummary,
} from "../musical-entity/musical-entity.service.js";
import type { EntitySummary } from "../musical-entity/musical-entity.types.js";
import type { Page } from "../interaction/interaction.types.js";
import { Favorite, FAVORITE_UNIQUE_INDEX } from "./favorite.entity.js";

export async function getUserFavorites(input: {
  userId: string;
  type: MusicalEntityType;
  page: number;
  pageSize: number;
}): Promise<Page<EntitySummary>> {
  const user = await orm.em.findOne(User, {
    id: Number(input.userId),
    bannedAt: null,
  });

  if (!user) {
    throw new HttpError(404, "Usuario no encontrado");
  }

  const [favorites, total] = await orm.em.findAndCount(
    Favorite,
    { user, musicalEntity: { type: input.type } },
    {
      populate: ["musicalEntity"],
      orderBy: { favoritedAt: "DESC" },
      limit: input.pageSize,
      offset: (input.page - 1) * input.pageSize,
    },
  );

  const items = await Promise.all(
    favorites.map(({ musicalEntity }) => getEntitySummary(musicalEntity)),
  );

  return {
    items,
    total,
    totalPages: Math.ceil(total / input.pageSize),
  };
}

type FavoriteInput = {
  type: MusicalEntityType;
  id: string;
  user: User;
};

function findFavorite(input: FavoriteInput) {
  return orm.em.findOne(Favorite, {
    user: input.user,
    musicalEntity: { type: input.type, deezerId: Number(input.id) },
  });
}

export async function isFavorite(
  input: FavoriteInput,
): Promise<{ isFavorite: boolean }> {
  return { isFavorite: (await findFavorite(input)) !== null };
}

export async function addFavorite(input: FavoriteInput): Promise<void> {
  if (await findFavorite(input)) return;

  const musicalEntity = await findOrCreateEntity(input.type, input.id);
  orm.em.create(Favorite, { user: input.user, musicalEntity });
  try {
    await orm.em.flush();
  } catch (err) {
    if (violatesUniqueIndex(err, FAVORITE_UNIQUE_INDEX)) return;
    throw err;
  }
  await refreshFavoritesCount(input.user);
}

export async function removeFavorite(input: FavoriteInput): Promise<void> {
  const favorite = await findFavorite(input);

  if (!favorite) {
    throw new HttpError(404, "Este contenido no está en tus favoritos");
  }

  await orm.em.remove(favorite).flush();
  await refreshFavoritesCount(input.user);
}

export async function deleteAllFavorites(user: User): Promise<void> {
  await orm.em.nativeDelete(Favorite, { user });
}

async function refreshFavoritesCount(user: User): Promise<void> {
  user.favoritesCount = await orm.em.count(Favorite, { user });
  await orm.em.flush();
}
