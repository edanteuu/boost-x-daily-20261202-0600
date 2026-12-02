// boost-x-daily-20261202-0600 — entry program.
//
// The entry itself is the four X quote posts named in POSTS.json; the house
// reads those posts on X and scores their reposts, quotes and likes. This
// program's only job is to prove the list is well formed and to hand the
// house an untouched copy of it:
//
//   1. read POSTS.json from the repository root (MAKEFUN_BOT_DIR),
//   2. validate its shape and every address it names,
//   3. write the file's bytes verbatim to MAKEFUN_OUTPUT_DIR/POSTS.json,
//   4. print each post address, one per line, and exit 0.
//
// It uses the Node standard library only, touches no network and reads no
// clock, so two runs write exactly the same bytes. Any problem with the
// list is a hard failure: an error on stderr and exit code 1, because a
// malformed list would fail the entry at the gate anyway.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One post address as X shows it: https://x.com/<handle>/status/<id>.
// www./mobile. prefixes and twitter.com are accepted spellings of the same
// address; a query or fragment after the id is read past.
const POST_ADDRESS =
  /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?(?:[?#].*)?$/;

// The bounty takes at most four posts per entry.
const MAX_POSTS = 4;

// The entry manifest: the four posts this entry hands in, each tied to the
// @makefunai pool post it quotes and the play code its text carries. The
// house checks all of this on X at the gate; checking it here too means a
// swapped or mistyped address fails loudly in this program instead of
// quietly at the gate. Every post must come from the one account that
// posted them, @URSAprotocol, and each must answer a different pool post.
const ENTRY_ACCOUNT = "URSAprotocol";

interface ManifestEntry {
  postId: string;
  quoteTargetId: string;
  playCode: string;
  story: string;
}

const MANIFEST: ManifestEntry[] = [
  {
    postId: "2128137355618029858",
    quoteTargetId: "2127815299768492175",
    playCode: "makefun-gem-dugout-cookie",
    story: "Wave AI — $7M ARR built by Uber's NYC boss, not an engineer",
  },
  {
    postId: "2128137944322244938",
    quoteTargetId: "2127762996738888175",
    playCode: "makefun-notebook-blade-figurine",
    story: "Felix — an AI agent with its own Stripe account earned $14,434 in 19 days",
  },
  {
    postId: "2128140594455388623",
    quoteTargetId: "2127714998575321542",
    playCode: "makefun-goblet-nickel-guppy",
    story: "Daymaker — custom cakes to sales prospects, $10K one month, almost $100K the next",
  },
  {
    postId: "2128145893262315916",
    quoteTargetId: "2127627216611860688",
    playCode: "makefun-garden-alley-heron",
    story: "Dialed — a dad and son vibe coded memory games with 50M+ plays",
  },
];

interface PostsFile {
  posts: string[];
}

interface CheckedPost {
  url: string;
  handle: string;
  id: string;
}

function fail(message: string): never {
  console.error(`boost entry: ${message}`);
  process.exit(1);
}

// Read POSTS.json as raw bytes (so the copy we write is byte-identical to
// the repository's file) and parse the same bytes for validation.
function loadPostsFile(path: string): { bytes: Buffer; data: PostsFile } {
  let bytes: Buffer;
  try {
    bytes = readFileSync(path);
  } catch {
    fail(`cannot read POSTS.json at ${path}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes.toString("utf8"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    fail('POSTS.json must be an object like {"posts": [...]}');
  }

  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must carry a "posts" array of post addresses');
  }
  if (posts.length < 1 || posts.length > MAX_POSTS) {
    fail(`POSTS.json names ${posts.length} posts; the bounty takes 1 to ${MAX_POSTS}`);
  }
  for (const item of posts) {
    if (typeof item !== "string") {
      fail("every item of POSTS.json must be a post address string");
    }
  }

  return { bytes, data: { posts: posts as string[] } };
}

// Validate one address and pull out its handle and numeric id.
function checkPost(url: string, position: number): CheckedPost {
  const match = POST_ADDRESS.exec(url);
  if (match === null) {
    fail(`post ${position} is not an X post address: ${url}`);
  }
  return { url, handle: match[1], id: match[2] };
}

// The same post named twice (in any spelling) is still one post; the list
// is counted as written, so a repeat is a mistake worth failing on here
// rather than discovering at the gate.
function rejectRepeats(checked: CheckedPost[]): void {
  const seen = new Set<string>();
  for (const post of checked) {
    if (seen.has(post.id)) {
      fail(`post ${post.id} is named more than once in POSTS.json`);
    }
    seen.add(post.id);
  }
}

// Cross-check the validated addresses against the entry manifest: every
// post must be one of the four this entry hands in, from the entry
// account, and no two may answer the same pool post.
function crossCheckManifest(checked: CheckedPost[]): ManifestEntry[] {
  const byId = new Map(MANIFEST.map((entry) => [entry.postId, entry]));
  const targets = new Set<string>();
  const matched: ManifestEntry[] = [];

  for (const post of checked) {
    if (post.handle.toLowerCase() !== ENTRY_ACCOUNT.toLowerCase()) {
      fail(`post ${post.id} is by @${post.handle}; this entry's posts are all by @${ENTRY_ACCOUNT}`);
    }
    const entry = byId.get(post.id);
    if (entry === undefined) {
      fail(`post ${post.id} is not one of this entry's four posts`);
    }
    if (targets.has(entry.quoteTargetId)) {
      fail(`two posts answer the same make.fun post ${entry.quoteTargetId}`);
    }
    targets.add(entry.quoteTargetId);
    matched.push(entry);
  }

  return matched;
}

// A short, deterministic summary of the entry: which post quotes which
// make.fun post under which play code. No clock, no counts — the house
// reads the live counts itself; this only documents the list.
function renderSummary(checked: CheckedPost[], matched: ManifestEntry[]): string {
  const lines = ["boost-x-daily-20261202-0600 — entry posts"];
  checked.forEach((post, index) => {
    const entry = matched[index];
    lines.push(
      `Q${index + 1} ${post.url} quotes ${entry.quoteTargetId} code ${entry.playCode} — ${entry.story}`,
    );
  });
  lines.push(`posts: ${checked.length}`);
  return `${lines.join("\n")}\n`;
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  const { bytes, data } = loadPostsFile(join(botDir, "POSTS.json"));
  const checked = data.posts.map((url, index) => checkPost(url, index + 1));
  rejectRepeats(checked);
  const matched = crossCheckManifest(checked);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), bytes);
  writeFileSync(join(outputDir, "summary.txt"), renderSummary(checked, matched));

  for (const post of checked) {
    console.log(post.url);
  }
  console.log(`boost entry: ${checked.length} post(s) validated and copied`);
}

main();
