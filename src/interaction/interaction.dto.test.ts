import "reflect-metadata";
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateReviewDTO } from "./interaction.dto.js";

async function getInvalidProperties(body: object): Promise<string[]> {
  const errors = await validate(plainToInstance(CreateReviewDTO, body));
  return errors.map((error) => error.property);
}

describe("Validación de una reseña", () => {
  test("acepta los puntajes de 0.5 a 5, de a media estrella", async () => {
    for (const value of [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]) {
      assert.deepEqual(await getInvalidProperties({ value }), [], `${value}`);
    }
  });

  test("rechaza cualquier otro puntaje", async () => {
    for (const value of [-1, 0, 0.25, 3.7, 5.5, "4", null, undefined]) {
      assert.deepEqual(
        await getInvalidProperties({ value }),
        ["value"],
        `${value}`,
      );
    }
  });

  test("acepta un texto de hasta 1000 caracteres", async () => {
    const review = { value: 4, content: "a".repeat(1000) };

    assert.deepEqual(await getInvalidProperties(review), []);
  });

  test("rechaza un texto de más de 1000 caracteres", async () => {
    const review = { value: 4, content: "a".repeat(1001) };

    assert.deepEqual(await getInvalidProperties(review), ["content"]);
  });
});
