import { OptionalProps } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
  Unique,
} from "@mikro-orm/decorators/legacy";
import { User } from "../user/user.entity.js";

export const FOLLOW_UNIQUE_INDEX = "follow_follower_id_followed_id_unique";

@Entity()
@Unique({
  name: FOLLOW_UNIQUE_INDEX,
  properties: ["follower", "followed"],
})
export class Follow {
  [OptionalProps]?: "followedAt";

  @PrimaryKey()
  id!: number;

  @ManyToOne()
  follower!: User;

  @ManyToOne()
  followed!: User;

  @Property({ nullable: false })
  followedAt: Date = new Date();
}
