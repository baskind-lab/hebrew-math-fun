/** Models a character's pieces in the background, so the page stays quick. */
import { type Mesh, type Piece, mesh, solids } from './clay.ts';

addEventListener('message', ({ data }: MessageEvent<Piece[]>) => {
  const everything = solids(data.flatMap((p) => p.lumps)),
    done = new Map<Piece, Mesh>(); // two wings are one shape
  for (const p of data) if (!done.has(p)) done.set(p, mesh(p, everything));
  postMessage(data.map((p) => done.get(p)));
});
