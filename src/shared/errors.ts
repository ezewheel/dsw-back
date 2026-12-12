import type { NextFunction, Request, Response } from "express";
import { UniqueConstraintViolationException } from "@mikro-orm/core";
import { ACTIVE_REVIEW_UNIQUE_INDEX } from "../interaction/interaction.entity.js";
import { MUSICAL_ENTITY_UNIQUE_INDEX } from "../musical-entity/musical-entity.entity.js";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
  ) {
    super(message);
  }
}

export function violatesUniqueIndex(err: unknown, index: string): boolean {
  return (
    err instanceof UniqueConstraintViolationException &&
    (err.sqlMessage?.includes(`.${index}'`) ?? false)
  );
}

function uniqueViolationMessage(err: UniqueConstraintViolationException) {
  if (violatesUniqueIndex(err, ACTIVE_REVIEW_UNIQUE_INDEX)) {
    return "Ya publicaste una reseña de esto. Recargá la página para verla.";
  }
  if (violatesUniqueIndex(err, MUSICAL_ENTITY_UNIQUE_INDEX)) {
    return "No se pudo guardar. Probá de nuevo.";
  }
  return "Ese valor ya está en uso";
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof HttpError) {
    return res
      .status(err.status)
      .json({ message: err.message, code: err.code });
  }

  if (err instanceof SyntaxError && "body" in err) {
    return res
      .status(400)
      .json({ message: "El cuerpo de la solicitud no es un JSON válido" });
  }

  if (err instanceof UniqueConstraintViolationException) {
    return res.status(409).json({ message: uniqueViolationMessage(err) });
  }

  console.error(err);
  return res.status(500).json({ message: "Error interno del servidor" });
}
