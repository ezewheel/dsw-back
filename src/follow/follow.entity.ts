import { OptionalProps } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
  Unique,
} from "@mikro-orm/decorators/legacy";
import { User } from "../user/user.entity.js";

@Entity()
@Unique({
  name: "follow_follower_id_followed_id_unique",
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
