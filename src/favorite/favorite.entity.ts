import { OptionalProps } from "@mikro-orm/core";
import {
  Entity,
  PrimaryKey,
  Property,
  ManyToOne,
  Unique,
} from "@mikro-orm/decorators/legacy";
import { User } from "../user/user.entity.js";
import { MusicalEntity } from "../musical-entity/musical-entity.entity.js";

export const FAVORITE_UNIQUE_INDEX =
  "favorite_user_id_musical_entity_id_unique";

@Entity()
@Unique({
  name: FAVORITE_UNIQUE_INDEX,
  properties: ["user", "musicalEntity"],
})
export class Favorite {
  [OptionalProps]?: "favoritedAt";

  @PrimaryKey()
  id!: number;

  @ManyToOne()
  user!: User;

  @ManyToOne()
  musicalEntity!: MusicalEntity;

  @Property({ nullable: false })
  favoritedAt: Date = new Date();
}