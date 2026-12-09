import { IsIn } from "class-validator";
import { ReviewsPageQueryDTO } from "../interaction/interaction.dto.js";
import {
  MUSICAL_ENTITY_TYPES,
  type MusicalEntityType,
} from "../musical-entity/musical-entity.entity.js";

export class UserFavoritesQueryDTO extends ReviewsPageQueryDTO {
  @IsIn(MUSICAL_ENTITY_TYPES, {
    message: "El tipo debe ser track, album o artist",
  })
  type!: MusicalEntityType;
}
