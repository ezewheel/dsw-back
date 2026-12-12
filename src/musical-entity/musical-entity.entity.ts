import { BigIntType, OptionalProps } from "@mikro-orm/core";
import { Entity, PrimaryKey, Property, Unique } from "@mikro-orm/decorators/legacy";

export const MUSICAL_ENTITY_TYPES = ["track", "album", "artist"] as const;

export type MusicalEntityType = (typeof MUSICAL_ENTITY_TYPES)[number];

export const MUSICAL_ENTITY_UNIQUE_INDEX =
  "musical_entity_type_deezer_id_unique";

@Entity()
@Unique({
  name: MUSICAL_ENTITY_UNIQUE_INDEX,
  properties: ["type", "deezerId"],
})
export class MusicalEntity {
  [OptionalProps]?: "artistDeezerId" | "ratingsCount" | "averageRating";

  @PrimaryKey()
  id!: number;

  @Property({ nullable: false, type: "bigint" })
  deezerId!: number;

  @Property({ nullable: false })
  type!: MusicalEntityType;

  @Property({ nullable: true, type: new BigIntType("number") })
  artistDeezerId: number | null = null;

  @Property({ nullable: false, type: "integer" })
  ratingsCount: number = 0;

  @Property({ nullable: false, type: "decimal", precision: 3, scale: 2 })
  averageRating: number = 0;
}
