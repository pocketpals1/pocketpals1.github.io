// Today's weather on every outdoor screen: snow lies on the ground and on top of things,
// rain makes everything wet with puddles, sunny days get warm light.
// It works on the pixels already drawn, so new places get it for free.
// Draw the place first, call drawWeatherLook, then draw your Pal and the front things.

// where the ground starts on each screen (everything above is sky, trees and buildings)
// new outdoor places use WEATHER_GROUND_DEFAULT, add a line here if it looks off
const WEATHER_GROUND = { garden: 46, park: 38, park_lake: 38, park_meadow: 36, pond: 36, map: 0 };
const WEATHER_GROUND_DEFAULT = 40;

function isOutdoorRoom(id) {
  return id === "garden" || !!(PLACES[id] && PLACES[id].outdoor);
}

function weatherLum(d, i) {
  return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
}

function isGrass(d, i) {
  return d[i + 1] >= d[i] && d[i + 1] > d[i + 2] + 8;
}

// grey-blue sky, nothing lands on it (the bit under a cloud looks like a top edge)
function isSky(d, i) {
  const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
  return b >= r && Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && weatherLum(d, i) > 100;
}

// water and ice, snow doesn't stay on it
function isWater(d, i) {
  return d[i + 2] > d[i] + 16 && d[i + 2] >= d[i + 1];
}

// little number from a spot so the same pixels stay snowy every frame
function weatherHash(x, y) {
  return ((x * 73856093) ^ (y * 19349663)) >>> 0;
}

function setPixel(d, i, r, g, b, mix = 1) {
  d[i] = d[i] + (r - d[i]) * mix;
  d[i + 1] = d[i + 1] + (g - d[i + 1]) * mix;
  d[i + 2] = d[i + 2] + (b - d[i + 2]) * mix;
}

function drawWeatherLook(ctx, id, w = 128, h = 72) {
  const weather = weatherNow();
  if (weather === "snow") snowLook(ctx, id, w, h);
  else if (weather === "rain") rainLook(ctx, id, w, h);
  else if (weather === "sunny") sunLook(ctx, w, h);
  sunsetLook(ctx, id, w, h);
}

function groundTop(id) {
  return id in WEATHER_GROUND ? WEATHER_GROUND[id] : WEATHER_GROUND_DEFAULT;
}

// top edges: a pixel that's darker than the one above it is the top of something,
// that's where snow lands and where rain shines
function topEdges(d, w, h, from) {
  const edges = [];
  for (let y = Math.max(1, from); y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const up = i - w * 4;
      if (weatherLum(d, up) - weatherLum(d, i) > 10 && !isSky(d, i) && !isWater(d, i)) edges.push(i);
    }
  }
  return edges;
}

function snowLook(ctx, id, w, h) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const ground = groundTop(id);
  const edges = topEdges(d, w, h, 4);

  // the ground is white, darker grass becomes the bumps and shadows in the snow
  for (let y = ground; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!isGrass(d, i)) continue;
      const l = weatherLum(d, i);
      const tuft = weatherHash(x, y) % 53 === 0;
      if (tuft) continue;
      if (l < 70) setPixel(d, i, 0xc8, 0xcc, 0xd4);
      else if (l < 95) setPixel(d, i, 0xd8, 0xdc, 0xe0);
      else setPixel(d, i, 0xe8, 0xe6, 0xe2);
    }
  }
  // a snow cap on top of every roof, fence, tree, bench and swing
  for (const i of edges) {
    setPixel(d, i, 0xec, 0xea, 0xe6);
    const up = i - w * 4;
    const x = (i / 4) % w;
    const y = Math.floor(i / 4 / w);
    if (weatherHash(x, y) % 3 === 0 && up >= 0) setPixel(d, up, 0xe4, 0xe2, 0xe0, 0.7);
  }
  // water gets a little icy
  for (let y = ground; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 2] > d[i + 1] + 10 && d[i + 2] > d[i] + 20) setPixel(d, i, 0xb8, 0xc8, 0xd4, 0.35);
    }
  }
  ctx.putImageData(img, 0, 0);
}

function rainLook(ctx, id, w, h) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const ground = groundTop(id);
  const edges = topEdges(d, w, h, 4);

  // grey wet day, grass and paths a bit darker
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (y >= ground) setPixel(d, i, d[i] * 0.82, d[i + 1] * 0.86, d[i + 2] * 0.92);
      else setPixel(d, i, 0x6a, 0x74, 0x80, 0.12);
    }
  }
  // wet shine on top of things
  for (const i of edges) setPixel(d, i, 0xb8, 0xc8, 0xd4, 0.45);

  // puddles, only on open grass so they don't sit on a bench
  const t = performance.now() / 1000;
  for (let k = 0; k < 7; k++) {
    const pw = 10 + weatherHash(k, 7) % 8;
    const cx = 4 + weatherHash(k, 3) % (w - pw - 8);
    const cy = ground + 4 + weatherHash(k, 5) % Math.max(1, h - ground - 8);
    if (cy + 2 >= h) continue;
    let open = true;
    for (let y = cy; y < cy + 3 && open; y++) {
      for (let x = cx; x < cx + pw; x++) if (!isGrass(d, (y * w + x) * 4)) { open = false; break; }
    }
    if (!open) continue;
    for (let y = 0; y < 3; y++) {
      const inset = y === 1 ? 0 : 2;
      for (let x = cx + inset; x < cx + pw - inset; x++) {
        const i = ((cy + y) * w + x) * 4;
        setPixel(d, i, 0x78, 0x88, 0x96);
        if (y === 0) setPixel(d, i, 0x98, 0xa8, 0xb4);
      }
    }
    // a raindrop ring that grows and starts again
    const phase = (t * 1.3 + k * 0.37) % 1;
    const r = Math.floor(phase * (pw / 2 - 1));
    const mid = cx + Math.floor(pw / 2);
    for (const x of [mid - r, mid + r]) setPixel(d, ((cy + 1) * w + x) * 4, 0xc8, 0xd4, 0xdc, 1 - phase);
  }
  // little splashes where drops hit the ground
  for (let k = 0; k < 6; k++) {
    const step = Math.floor(t * 4 + k * 0.5);
    const x = weatherHash(step, k) % w;
    const y = ground + weatherHash(k, step) % Math.max(1, h - ground);
    const i = (y * w + x) * 4;
    setPixel(d, i, 0xc8, 0xd4, 0xdc, 0.8);
    if (x > 0) setPixel(d, i - 4, 0xc8, 0xd4, 0xdc, 0.4);
    if (x < w - 1) setPixel(d, i + 4, 0xc8, 0xd4, 0xdc, 0.4);
  }
  ctx.putImageData(img, 0, 0);
}

// warm light in the day, the night stays the night
function sunLook(ctx, w, h) {
  if (darkness() > 0) return;
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = "#f8e0a0";
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// sunrise and sunset: the sky blends from purple up top into pink and warm peach by the hills,
// with a low sun and a soft glow round it. Everything else gets a warm light.
// Grey days get a weaker glow and no sun
function sunsetLook(ctx, id, w = 128, h = 72) {
  const glow = sunGlow();
  if (glow.power <= 0) return;
  const weather = weatherNow();
  const grey = weather === "rain" || weather === "snow" || weather === "cloudy";
  const power = glow.power * (grey ? 0.55 : 1);
  const ground = groundTop(id);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  // the gradient runs down to the lowest bit of open sky (behind the hills),
  // not to the grass, or most of the sky only ever gets the top colour
  let horizon = 0;
  for (let y = 0; y < ground; y++) {
    for (let x = 0; x < w; x++) {
      if (isSky(d, (y * w + x) * 4)) { horizon = y; break; }
    }
  }
  horizon = Math.max(horizon, 8);
  const down = sunDown();
  const sun = !grey && down < 1 && ground > 0
    ? { x: glow.rising ? 30 : 64, y: Math.round(horizon * 0.25 + (horizon - 2 - horizon * 0.25) * down) }
    : null;
  const halo = [0xf8, 0xd0, 0xa0];
  for (let y = 0; y < h; y++) {
    const skyColor = sunSkyColor(glow, Math.min(1, y / horizon));
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (y < ground && isSky(d, i)) {
        const r = sun ? Math.hypot(x - sun.x, (y - sun.y) * 1.4) : 99;
        if (r < 2.5) setPixel(d, i, 0xff, 0xf0, 0xc0, 1);
        else if (r < 4) setPixel(d, i, 0xf8, 0xd8, 0x90, 1);
        else {
          let c = skyColor;
          // pixel steps of glow round the sun, so it still looks hand drawn
          if (r < 18) c = mixRgb(c, halo, r < 8 ? 0.5 : r < 12 ? 0.32 : 0.16);
          setPixel(d, i, c[0], c[1], c[2], power * 0.92);
        }
      } else if (y < ground && sun && Math.hypot(x - sun.x, y - sun.y) < 12) {
        // a bit of the low sun shines on the hills next to it
        setPixel(d, i, halo[0], halo[1], halo[2], 0.12 * power);
      } else {
        // warm light on the ground and things, a bit like looking through pink orange glass
        const m = power * 0.22;
        const tint = mixRgb(glow.low, glow.mid, 0.4);
        d[i] = d[i] * (1 - m) + d[i] * tint[0] / 200 * m;
        d[i + 1] = d[i + 1] * (1 - m) + d[i + 1] * tint[1] / 200 * m;
        d[i + 2] = d[i + 2] * (1 - m) + d[i + 2] * tint[2] / 200 * m;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

// what you see through the open front door: sky, weather and the path outside
function drawDoorOutside(ctx, x, y, w, h) {
  const skyH = h - 12;
  drawWindowSky(ctx, x, y, w, skyH);
  const dark = darkness() > 0.6;
  const weather = weatherNow();
  let grass = dark ? "#2a3020" : "#5a6a38";
  if (weather === "snow") grass = dark ? "#8a8e9c" : "#e4e2de";
  if (weather === "rain") grass = dark ? "#222a1e" : "#4a5a34";
  px(ctx, x, y + skyH, w, 12, grass);
  // the garden fence far away
  px(ctx, x, y + skyH - 4, w, 1, dark ? "#2e2418" : "#6e5438");
  for (let fx = x + 1; fx < x + w; fx += 4) px(ctx, fx, y + skyH - 6, 2, 6, dark ? "#2e2418" : "#7e6040");
  if (weather === "snow") {
    for (let fx = x + 1; fx < x + w; fx += 4) px(ctx, fx, y + skyH - 7, 2, 1, "#ece8e4");
    px(ctx, x, y + skyH - 5, w, 1, "#ece8e4");
    px(ctx, x + 3, y + skyH + 5, 4, 1, "#c8ccd4");
    px(ctx, x + 11, y + skyH + 8, 3, 1, "#c8ccd4");
  }
  if (weather === "rain") {
    px(ctx, x + 4, y + skyH + 6, 9, 2, "#78889a");
    px(ctx, x + 5, y + skyH + 6, 7, 1, "#98a8b4");
    const t = performance.now() / 1000;
    for (let i = 0; i < 4; i++) {
      const fy = Math.floor((i * 7 + t * 18) % (h - 1));
      px(ctx, x + (i * 5 + 2) % w, y + fy, 1, 2, "#a8bccc");
    }
  }
}
