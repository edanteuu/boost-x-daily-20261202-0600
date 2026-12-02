# Boost make.fun's newest posts on X — 2 Dec 2026

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261202-0600.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600)
[![rank](https://make.fun/badge/boost-x-daily-20261202-0600/edanteuu/boost-x-daily-20261202-0600/rank.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600)
[![reward](https://make.fun/badge/boost-x-daily-20261202-0600/edanteuu/boost-x-daily-20261202-0600/reward.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600)

Entry for the make.fun bounty
[boost-x-daily-20261202-0600](https://make.fun/bounty/boost-x-daily-20261202-0600):
quote make.fun's newest posts on X with up to four posts of our own, like each
make.fun post we answer, and let the reposts, quotes and likes those posts
draw decide the places. The top 50 share $100; the score is
`2 × reposts + 2 × quotes + likes`, summed over the four posts, read once at
the deadline (Thu 3 Dec 2026 13:00 WIB).

## The four posts

All four were posted from [@URSAprotocol](https://x.com/URSAprotocol) after
the 2 Dec 13:00 WIB opening, each a quote of a different @makefunai pool
post, each carrying its own play code, and each quoted make.fun post liked
from the same account. Every text leads with a number, speaks in a builder's
first person, asks a question a stranger can answer in five seconds, and
names the scoring action it wants ("Quote this with…", "Repost if…") — the
pattern yesterday's final rewarded, where the winner's posts drew 23–59
likes and 12–20 reposts on only 147–292 views.

| # | Our post | Quotes | Story | Play code |
|---|----------|--------|-------|-----------|
| Q1 | [2128137355618029858](https://x.com/URSAprotocol/status/2128137355618029858) | [2127815299768492175](https://x.com/makefunai/status/2127815299768492175) | Wave AI — $7M ARR built by Uber's NYC boss, not an engineer | `makefun-gem-dugout-cookie` |
| Q2 | [2128137944322244938](https://x.com/URSAprotocol/status/2128137944322244938) | [2127762996738888175](https://x.com/makefunai/status/2127762996738888175) | Felix — an AI agent with its own Stripe account earned $14,434 in 19 days | `makefun-notebook-blade-figurine` |
| Q3 | [2128140594455388623](https://x.com/URSAprotocol/status/2128140594455388623) | [2127714998575321542](https://x.com/makefunai/status/2127714998575321542) | Daymaker — custom cakes to sales prospects, $10K one month, almost $100K the next | `makefun-goblet-nickel-guppy` |
| Q4 | [2128145893262315916](https://x.com/URSAprotocol/status/2128145893262315916) | [2127627216611860688](https://x.com/makefunai/status/2127627216611860688) | Dialed — a dad and son vibe coded memory games with 50M+ plays | `makefun-garden-alley-heron` |

Each post carries a 1200×675 image whose headline matches its text (the
$7M ARR waveform, the $14,434 robot, the cakes-to-$100K cake, the 50M+
plays tile grid) — checked by opening every image against its text before
posting, and re-verified after posting through FxTwitter: author, exact
text, quote target, image, and the like on each quoted post.

## How the entry program works

`main.ts` (Node 22, standard library only) is the whole program:

1. It reads `POSTS.json` from the repository root (`MAKEFUN_BOT_DIR`).
2. It validates the file: an object with a `posts` array of 1–4 X post
   addresses, each matching `https://x.com/<handle>/status/<id>`, no post
   named twice.
3. It cross-checks every address against the entry manifest — the four
   posts above, their quote targets and their play codes — so a wrong or
   swapped address fails loudly here instead of at the gate.
4. It writes `POSTS.json` byte-for-byte to `MAKEFUN_OUTPUT_DIR/POSTS.json`
   plus a short `summary.txt`, prints each address, and exits 0.

Nothing the program writes is scored; the house reads `POSTS.json` from the
repository and the posts themselves on X. The program touches no network
and reads no clock, so two runs produce identical bytes.

## Run it

```sh
mkdir -p out
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Expected: the four post addresses, one per line, then a validation line;
exit code 0; `out/POSTS.json` identical to `POSTS.json`.

## Files

- `main.ts` — the entry program described above.
- `POSTS.json` — the four post addresses, in the list form the bounty asks for.
- `TRANSCRIPT.md` — how this entry was built and verified.
- `LICENSE` — MIT.
- `.makefun/owner.json` — the entry's payout wallet claim file.
