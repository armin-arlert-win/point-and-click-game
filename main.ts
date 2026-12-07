// Warung Jamu Mbah Sari — the entry's hand-in program (Node 22, standard
// library only). It copies this repository's game/ and screenshots/ beside it
// into the output directory and writes /output/dossier.json with the vendored
// make.fun library, so the judge reads exactly the game the player plays.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const REPO = fileURLToPath(new URL('.', import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own limits, from the bounty's gate: text 160 KiB, at most 4
// screenshots of 256 KiB, game/ at most 993 entries and 48 MiB, paths at
// most 1000 bytes. Passing the same limits here means a local run fails
// exactly where the scorer would.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path) {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function isFile(path) {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

// Every way this entry could break the scorer's caps, one line each, found
// by walking the output directory the same way buildDossier does. This is
// the full list; buildDossier itself stops at the first problem it meets.
function findProblems(outDir) {
  const problems = [];
  const fmt = (n) => n.toLocaleString('en-US');

  const gameDir = join(outDir, 'game');
  if (!isDir(gameDir)) {
    problems.push('game/ is missing or not a directory (the playable game lives there, index.html at its root)');
  } else {
    let entries = 0;
    let bytes = 0;
    const stack = [''];
    const topCounts = new Map();
    while (stack.length > 0) {
      const rel = stack.pop();
      let listing;
      try {
        listing = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
      } catch {
        problems.push(`game/${rel === '' ? '' : `${rel}/`} cannot be read`);
        continue;
      }
      for (const entry of listing) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(path) > CAPS.game_path_max_bytes) {
          problems.push(`game/${path}: a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(CAPS.game_path_max_bytes)})`);
        }
        entries += 1;
        const top = path.split('/')[0];
        topCounts.set(top, (topCounts.get(top) ?? 0) + 1);
        const full = join(gameDir, path);
        const stat = lstatSync(full);
        if (stat.isDirectory()) stack.push(path);
        else if (stat.isFile()) bytes += stat.size;
        else problems.push(`game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
    if (entries > CAPS.game_max_files) {
      const biggest = [...topCounts].sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([top, count]) => `game/${top}/ (${fmt(count)})`).join(', ');
      problems.push(`game/ holds ${fmt(entries)} files and directories (max ${fmt(CAPS.game_max_files)})${biggest ? `; most in ${biggest}` : ''}`);
    }
    if (bytes > CAPS.game_max_bytes) {
      problems.push(`game/'s files come to ${fmt(bytes)} bytes (max ${fmt(CAPS.game_max_bytes)})`);
    }
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath)) problems.push('game/index.html is missing (the page a browser opens)');
    else if (!isFile(indexPath)) problems.push('game/index.html is not a regular file');
    else if (lstatSync(indexPath).size > 1024 * 1024) {
      problems.push(`game/index.html is ${fmt(lstatSync(indexPath).size)} bytes (max 1,048,576)`);
    }
  }

  const shotsDir = join(outDir, 'screenshots');
  if (!isDir(shotsDir)) {
    problems.push('screenshots/ is missing or not a directory (it holds the game screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > CAPS.screenshots.max) {
      problems.push(`screenshots/ holds ${shots.length} files (max ${CAPS.screenshots.max}): ${shots.join(', ')}`);
    }
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const full = join(shotsDir, name);
      const size = lstatSync(full).size;
      if (size > CAPS.screenshots.max_bytes) {
        problems.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(CAPS.screenshots.max_bytes)})`);
      }
      const head = readFileSync(full).subarray(0, 8);
      const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!png && !jpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems;
}

mkdirSync(OUT, { recursive: true });
// The grader may hand us an /output that already holds files from an
// earlier run. Clear only what is inside it — never the directory itself:
// in the grader /output is a root-owned mount and unlinking it fails with
// EACCES. Without this, a stale extra screenshot pushes the dossier over
// the 4-image cap and the run exits 1.
for (const child of readdirSync(OUT)) {
  rmSync(join(OUT, child), { recursive: true, force: true });
}
cpSync(join(REPO, 'game'), join(OUT, 'game'), { recursive: true });
mkdirSync(join(OUT, 'screenshots'), { recursive: true });
if (existsSync(join(REPO, 'screenshots'))) {
  cpSync(join(REPO, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(OUT, 'dossier.json'), buildDossier(OUT, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = findProblems(OUT);
  if (problems.length === 0) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
  } else {
    console.error(
      [
        `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length} ${problems.length === 1 ? 'reason' : 'reasons'}):`,
        ...problems.map((line) => `  ${line}`),
        `(buildDossier stopped at the first it met: ${err.message})`,
      ].join('\n'),
    );
  }
  process.exitCode = 1;
}
