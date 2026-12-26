![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/arf93/mercusuar-senja-20261226/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/arf93/mercusuar-senja-20261226/reward.svg)

# MERCUSUAR SENJA

Entry for the make.fun bounty [best-open-world-game-20261224-0000](https://make.fun/bounty/best-open-world-game-20261224-0000).

The lighthouse moves every time a lantern lights, and the map only exists
where you have walked: 9 districts, 27 landmarks, 9 errands, 6 routes,
1 lighthouse that will not stay put.

A top-down open world on a fictional Acehnese coast at dusk. The atlas
starts blank: districts and routes only appear on your map after you have
walked, ridden, or sailed them. Carry 9 errands between 27 landmarks in
9 districts, light each district lantern, ride becaks on land and boats
on 6 water routes, and chase a lighthouse that moves to a new headland
every time a lantern lights. Light all 9 lanterns and carry the dawn bell
to the lighthouse.

Controls: WASD or arrows to walk, Shift to run, E to pick up, deliver,
ride a becak or sail a boat route, M for the full atlas, click to set a
course.

- `game/` — the playable game, static files, no network
- `game/src/world.js` — 9 districts, 27 landmarks, 9 errands, 6 routes
- `game/src/main.js` — movement, atlas fog, lanterns, moving lighthouse
- `screenshots/` — real renders of the game (`?shot=1..4`)
- `vendor/makefun-game.ts` — the make.fun kit, vendored unchanged
- `main.ts` — hands the game in: copies game/ and screenshots/, writes dossier.json

Serve locally with `node serve.ts`, then open http://localhost:8080.
