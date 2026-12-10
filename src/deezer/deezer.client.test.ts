import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { getAlbumTracks, getTrack } from "./deezer.client.js";

function mockDeezerResponses(...bodies: unknown[]) {
  const pending = [...bodies];
  return mock.method(globalThis, "fetch", async () =>
    Response.json(pending.shift()),
  );
}

describe("Cliente de Deezer", () => {
  afterEach(() => mock.restoreAll());

  test("junta las canciones de todas las páginas de un álbum", async () => {
    const firstTrack = { id: 1, title: "One More Time", duration: 320 };
    const secondTrack = { id: 2, title: "Aerodynamic", duration: 212 };
    const nextPage = "https://api.deezer.com/album/10/tracks?index=100";
    const fetchMock = mockDeezerResponses(
      { data: [firstTrack], next: nextPage },
      { data: [secondTrack] },
    );

    const tracks = await getAlbumTracks(10);

    assert.deepEqual(tracks, [firstTrack, secondTrack]);
    assert.equal(fetchMock.mock.callCount(), 2);
    assert.equal(fetchMock.mock.calls[1]?.arguments[0], nextPage);
  });

  test("responde 404 si el contenido no existe en Deezer", async () => {
    mockDeezerResponses({ error: { code: 800, message: "no data" } });

    await assert.rejects(getTrack(1), { status: 404 });
  });

  test("responde 502 si Deezer devuelve otro error", async () => {
    mockDeezerResponses({ error: { code: 4, message: "Quota limit exceeded" } });

    await assert.rejects(getTrack(1), { status: 502 });
  });
});
