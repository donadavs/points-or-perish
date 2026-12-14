# Backgrounds for Points or Perish

Each background is one file, `bg/<id>.js`, registered with `POP.bg({...})`. `index.html` loads `bg/manifest.js`, which loads `bg/_api.js` and then every id in its list. Don't edit `index.html`.

```js
(function(){const {g,W,H,shp,ell,rr,ln,txt,cloud,hills,tree,tiles,bgk:K}=POP;
POP.bg({
  id:'my_place', name:'My Place',      // name shows on the "Meanwhile..." card and the place label
  indoor:true,     // no rain or snow, softer night tint
  nosnow:true,     // never snows here
  tod:'day',       // fixed time of day ('day' or 'night'); leave out to allow day, sunset and night
  hang:false,      // true adds it to the random hangout pool (only for places that need no explanation)
  trip:'Host line: how the cast ended up here.',
  lines:['Line for A','Line for B','Host closing line'],   // the starter trip scene trip_<id>
  draw(){ ... },   // the static picture, 960x540, ground line about y=430-440 (characters stand on 440)
  anim(t){ ... }   // optional, cheap moving bits drawn every frame on top
});})();
```

- `draw()` runs once; the result is kept in one shared offscreen canvas, so a background costs one drawImage per frame. Keep `anim()` to a handful of shapes.
- Kit (`POP.bgk`): `fill(c)`, `grad([colors])`, `radial(x,y,r,a,b)`, `dots(n,col,h,size,seed,y0)`, `ground(y,col)`, `blob(x,y,r,col)`, `star(x,y,r,col)`, `eyes(x,y,s)`, `seed(n)` (repeatable random).
- Settings and tropes only: no characters, names or looks from existing shows or games. G-rated.
- Story scenes use a place with `"bg":"<id>"`; add `"trip":true` for the swirl wipe and "Meanwhile..." card. Run `node tools/build-story.js` and `node tools/validate-scenes.js`.
- Add your id to `bg/manifest.js` (re-read it first; other threads edit it too).
