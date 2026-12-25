# Meridian Atlas

[Open the atlas](https://jamesfrankbell.github.io/meridian-atlas/)

Explore a world map, look up places, and practice map skills with an eight-question quiz. Switch between continent colors, population estimates, and an outline map for printing.

## Offline use

Download `docs/index.html` and open it in a browser. The page includes its data and media, so it works offline.

## Development

Edit the templates and JavaScript in `src/`. Rebuild the page with Python 3 and run the checks with Node.js. Both use only their standard libraries.

```sh
python3 build.py
node tests/test.js
node tests/tinytest.js
node tests/balltest.js
node tests/portaltest.js
node tests/sighttest.js
```

GitHub Pages serves `docs/` from the `main` branch. Commit the rebuilt page alongside source changes.

## Map data

The atlas uses Natural Earth's [country boundaries](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) and [populated places](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-populated-places/). Boundaries are generalized at this scale. Population figures refer to the years shown on the map.
