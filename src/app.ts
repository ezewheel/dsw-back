import "reflect-metadata";
import { readFileSync } from "node:fs";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { orm } from "./shared/db/orm.js";
import { config } from "./shared/config.js";
import { errorHandler } from "./shared/errors.js";
import { RequestContext } from "@mikro-orm/core";
import authRouter from "./auth/auth.routes.js";
import musicalEntityRouter from "./musical-entity/musical-entity.routes.js";
import interactionRouter from "./interaction/interaction.routes.js";
import userRouter from "./user/user.routes.js";
import followRouter from "./follow/follow.routes.js";
import favoriteRouter from "./favorite/favorite.routes.js";

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.use((req, res, next) => {
  RequestContext.create(orm.em, next);
});

app.use("/auth", authRouter);
app.use("/musical-entity", musicalEntityRouter);
app.use("/interaction", interactionRouter);
app.use("/user", userRouter);
app.use("/follow", followRouter);
app.use("/favorite", favoriteRouter);

if (!config.isProduction) {
  const apiDocs = JSON.parse(
    readFileSync(new URL("../docs/openapi.json", import.meta.url), "utf8"),
  );
  app.use("/api", swaggerUi.serve, swaggerUi.setup(apiDocs));
}

app.use(errorHandler);

export default app;
