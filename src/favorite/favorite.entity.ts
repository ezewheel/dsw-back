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

@Entity()
@Unique({
  name: "favorite_user_id_musical_entity_id_unique",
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