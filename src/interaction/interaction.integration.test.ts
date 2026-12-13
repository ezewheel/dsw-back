import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, mock, test } from "node:test";
import app from "../app.js";
import { orm } from "../shared/db/orm.js";

const TEST_DATABASE = "dsw_test";

if (orm.config.get("dbName") !== TEST_DATABASE) {
  throw new Error(`Los tests solo pueden usar la base ${TEST_DATABASE}`);
}

const realFetch = globalThis.fetch;
let server: Server;

function mockDeezer() {
  mock.method(globalThis, "fetch", async (url: string) => {
    const id = Number(url.split("/").at(-1));
    return Response.json({
      id,
      type: "track",
      title: "One More Time",
      duration: 320,
      artist: { id: 27, name: "Daft Punk" },
      album: { id: 302127, title: "Discovery", cover_medium: "", cover_big: "" },
    });
  });
}

async function request(
  method: string,
  path: string,
  { token, body }: { token?: string; body?: object } = {},
) {
  const { port } = server.address() as AddressInfo;
  const response = await realFetch(`http://localhost:${port}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  };
}

async function registerUser(nickname: string): Promise<string> {
  const response = await request("POST", "/auth/register", {
    body: {
      email: `${nickname}@example.com`,
      password: "contraseña-de-prueba",
      nickname,
    },
  });
  assert.equal(response.status, 201);
  return response.body.token;
}

before(async () => {
  mockDeezer();
  await orm.schema.dropDatabase(TEST_DATABASE);
  await orm.schema.ensureDatabase();
  await orm.schema.create();
  server = app.listen(0);
});

after(async () => {
  server?.close();
  await orm.schema.dropDatabase(TEST_DATABASE);
  await orm.close();
  mock.restoreAll();
});

describe("Puntuar y reseñar una canción", () => {
  test("guarda la reseña y la muestra en la ficha de la canción", async () => {
    const token = await registerUser("ana");

    const created = await request("POST", "/interaction/track/1/reviews", {
      token,
      body: { value: 4.5, content: "Un clásico" },
    });
    assert.equal(created.status, 201);

    const reviews = await request("GET", "/interaction/track/1/reviews");
    assert.equal(reviews.status, 200);
    assert.equal(reviews.body.total, 1);
    assert.equal(reviews.body.items[0].user.nickname, "ana");
    assert.equal(reviews.body.items[0].value, 4.5);
    assert.equal(reviews.body.items[0].content, "Un clásico");
  });

  test("calcula el promedio con las reseñas de todos los usuarios", async () => {
    const firstToken = await registerUser("beto");
    const secondToken = await registerUser("carla");

    await request("POST", "/interaction/track/2/reviews", {
      token: firstToken,
      body: { value: 5 },
    });
    await request("POST", "/interaction/track/2/reviews", {
      token: secondToken,
      body: { value: 2 },
    });

    const track = await request("GET", "/musical-entity/track/2");
    assert.equal(track.body.averageRating, 3.5);
    assert.equal(track.body.ratingsCount, 2);
  });

  test("edita la reseña si el usuario ya había reseñado la canción", async () => {
    const token = await registerUser("dani");

    await request("POST", "/interaction/track/3/reviews", {
      token,
      body: { value: 2 },
    });
    const edited = await request("POST", "/interaction/track/3/reviews", {
      token,
      body: { value: 4 },
    });
    assert.equal(edited.status, 200);

    const reviews = await request("GET", "/interaction/track/3/reviews");
    assert.equal(reviews.body.total, 1);
    assert.equal(reviews.body.items[0].value, 4);
  });

  test("rechaza la reseña sin sesión o con un puntaje inválido", async () => {
    const token = await registerUser("eva");

    const withoutSession = await request(
      "POST",
      "/interaction/track/4/reviews",
      { body: { value: 4 } },
    );
    assert.equal(withoutSession.status, 401);

    const invalidRating = await request(
      "POST",
      "/interaction/track/4/reviews",
      { token, body: { value: 4.7 } },
    );
    assert.equal(invalidRating.status, 400);

    const reviews = await request("GET", "/interaction/track/4/reviews");
    assert.equal(reviews.body.total, 0);
  });
});

describe("Eliminar la cuenta", () => {
  test("borra sus seguimientos, favoritos y reseñas", async () => {
    const deletedToken = await registerUser("fede");
    const remainingToken = await registerUser("gabi");
    const deleted = await request("GET", "/user/me", { token: deletedToken });
    const remaining = await request("GET", "/user/me", {
      token: remainingToken,
    });

    await request("POST", `/follow/${remaining.body.id}`, {
      token: deletedToken,
    });
    await request("POST", `/follow/${deleted.body.id}`, {
      token: remainingToken,
    });
    await request("POST", "/favorite/track/5", { token: deletedToken });
    await request("POST", "/interaction/track/5/reviews", {
      token: deletedToken,
      body: { value: 4 },
    });
    await request("POST", "/interaction/track/5/reviews", {
      token: remainingToken,
      body: { value: 2 },
    });

    const beforeDeletion = await request("GET", "/user/me", {
      token: deletedToken,
    });
    assert.equal(beforeDeletion.body.followersCount, 1);
    assert.equal(beforeDeletion.body.followingCount, 1);
    assert.equal(beforeDeletion.body.favoritesCount, 1);
    const trackBeforeDeletion = await request("GET", "/musical-entity/track/5");
    assert.equal(trackBeforeDeletion.body.ratingsCount, 2);

    const deletion = await request("DELETE", "/user/me", {
      token: deletedToken,
      body: { password: "contraseña-de-prueba" },
    });
    assert.equal(deletion.status, 204);

    const profile = await request("GET", "/user/me", {
      token: remainingToken,
    });
    assert.equal(profile.body.followersCount, 0);
    assert.equal(profile.body.followingCount, 0);

    const track = await request("GET", "/musical-entity/track/5");
    assert.equal(track.body.ratingsCount, 1);
    assert.equal(track.body.averageRating, 2);
  });
});

describe("Pedidos simultáneos", () => {
  const twiceAtOnce = (send: () => ReturnType<typeof request>) =>
    Promise.all([send(), send()]);

  test("dos reseñas a la vez del mismo usuario dejan una sola", async () => {
    const firstReviewerToken = await registerUser("hugo");
    const token = await registerUser("ines");
    await request("POST", "/interaction/track/6/reviews", {
      token: firstReviewerToken,
      body: { value: 3 },
    });

    const responses = await twiceAtOnce(() =>
      request("POST", "/interaction/track/6/reviews", {
        token,
        body: { value: 4 },
      }),
    );
    assert.deepEqual(responses.map(({ status }) => status).sort(), [201, 409]);
    const rejected = responses.find(({ status }) => status === 409);
    assert.match(rejected?.body.message, /Ya publicaste una reseña/);

    const reviews = await request("GET", "/interaction/track/6/reviews");
    assert.equal(reviews.body.total, 2);
  });

  test("seguir a alguien dos veces a la vez lo sigue una sola vez", async () => {
    const followerToken = await registerUser("juan");
    const followedToken = await registerUser("kati");
    const followed = await request("GET", "/user/me", { token: followedToken });

    const responses = await twiceAtOnce(() =>
      request("POST", `/follow/${followed.body.id}`, { token: followerToken }),
    );
    assert.deepEqual(responses.map(({ status }) => status), [204, 204]);

    const profile = await request("GET", "/user/me", { token: followedToken });
    assert.equal(profile.body.followersCount, 1);
  });

  test("marcar un favorito dos veces a la vez lo guarda una sola vez", async () => {
    const firstFanToken = await registerUser("lara");
    const token = await registerUser("mati");
    await request("POST", "/favorite/track/7", { token: firstFanToken });

    const responses = await twiceAtOnce(() =>
      request("POST", "/favorite/track/7", { token }),
    );
    assert.deepEqual(responses.map(({ status }) => status), [204, 204]);

    const profile = await request("GET", "/user/me", { token });
    assert.equal(profile.body.favoritesCount, 1);
  });
});
