/*
 * The points trace the reference S on a 790 × 480 canvas. Each triple is the
 * center and radius of a metaball in that image's coordinate system.
 */
const profiles = [
  {
    slug: "a-sombra-da-ria",
    home: [0.76, 0.74],
    arc: [15, 16],
    circles: [[381,111.6,81],[441,100.9,87.4],[508.1,100.9,88.7],[569.6,96.4,88],[613.6,99.8,79.5],[638.2,111,68.4]],
  },
  {
    slug: "elephant",
    preview: "/media/riverland-preview-0751-1080.mp4",
    home: [-0.76, 0.64],
    arc: [-19, 13],
    circles: [[178.1,189.7,57.4],[214.6,186.5,85.3],[239.9,174.5,93],[288.1,144.6,90.3],[340.1,131.6,85.5]],
  },
  {
    slug: "FM",
    preview: "/media/mr-banana-preview-0132-1080.mp4",
    home: [-0.12, -0.02],
    arc: [10, -14],
    circles: [[276.7,216.2,57.8],[316.1,229.3,51.5],[380.2,236.1,80.9],[417.5,252.8,100],[483,255.5,101],[329.1,335,85],[260.5,348.8,74]],
  },
  {
    slug: "avcb",
    home: [0.72, -0.48],
    arc: [24, -18],
    circles: [[465.7,336.1,73.6],[533.4,314.3,95.3],[571.6,267.6,128.1],[650,267.1,99.5],[675.4,284.3,78.7],[619,304.5,89]],
  },
  {
    slug: "Arrangements",
    home: [-0.78, -0.74],
    arc: [-22, -11],
    circles: [[88.2,413.7,50.1],[131,390.7,82],[181.7,373,84],[230.3,367,87],[293.7,362.5,79],[363.6,357.3,66.8],[413,352.6,59]],
  },
];

const HOLD = 3.2;
const OPEN = 3.25;
const FLOAT = 12;
const GATHER = 3.8;
const CYCLE = HOLD + OPEN + FLOAT + GATHER;
const LAUNCH = 0.62;
const ORIGIN = [392, 243];
const OUTLINE = [670, 403];
const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => {
  const x = clamp(value);
  return x * x * x * (10 + x * (-15 + x * 6));
};
const mix = (from, to, amount) => from + (to - from) * amount;

export const CAPSULE_COUNT = profiles.length;

export function chooseCapsuleProjects(projects) {
  return profiles.flatMap(({ slug, preview }) => {
    const project = projects.find((entry) => entry.slug === slug && (entry.vimeoLink || entry.thumbnailUrl));
    if (!project) return [];
    if (project.capsuleArtwork) return [{ ...project, thumbnailUrl: project.capsuleArtwork, previewUrl: null }];
    return [{ ...project, previewUrl: preview ?? project.previewUrl }];
  });
}

function formationWeight(seconds, index) {
  if (seconds < HOLD) return 1;
  if (seconds < HOLD + OPEN) {
    return 1 - ease((seconds - HOLD - index * 0.12) / (OPEN - 0.48));
  }
  if (seconds < HOLD + OPEN + FLOAT) return 0;
  const offset = (CAPSULE_COUNT - 1 - index) * 0.13;
  return ease((seconds - HOLD - OPEN - FLOAT - offset) / (GATHER - 0.52));
}

function extentFor(circles) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y, radius] of circles) {
    // The texture frame uses the visible iso-contour, rather than the
    // slightly larger support radius used by the metaball kernel.
    const inset = radius * 0.74;
    bounds[0] = Math.min(bounds[0], x - inset);
    bounds[1] = Math.min(bounds[1], y - inset);
    bounds[2] = Math.max(bounds[2], x + inset);
    bounds[3] = Math.max(bounds[3], y + inset);
  }
  return bounds;
}

function assignCircles(blob, profile) {
  const authored = [...profile.circles].sort((a, b) => a[0] - b[0]);
  const ordered = [...blob.circles].sort((a, b) => a.localX - b.localX);
  const activePositions = new Set(authored.map((_, i) => Math.round(i * (ordered.length - 1) / (authored.length - 1))));
  const targetByCircle = new Map(ordered.map((circle, index) => {
    const sample = index * (authored.length - 1) / (ordered.length - 1);
    const [x, y, radius] = authored[Math.round(sample)];
    const active = activePositions.has(index);
    return [circle, [x, y, active ? radius : 0]];
  }));

  const [left, top, right, bottom] = extentFor(authored);
  return {
    blob,
    profile,
    targets: blob.circles.map((circle) => targetByCircle.get(circle)),
    coordinates: new Float32Array(blob.circles.length * 3),
    referenceFrame: [(left + right) / 2, (top + bottom) / 2, (right - left) * 0.52, (bottom - top) * 0.52],
    frame: new Float32Array(4),
    center: new Float32Array(2),
    visible: false,
  };
}

export function createCapsuleFormation(simulation, { reducedMotion, threshold, falloff, kernelGain }) {
  const entries = profiles.map((profile, index) => assignCircles(simulation.blobs[index], profile));
  let elapsed = 0;
  let clock = 0;
  let interrupted = false;
  let launchTime = LAUNCH;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let layoutScale = 1;
  let seeded = false;

  function resize(width, height, scale) {
    viewportWidth = width;
    viewportHeight = height;
    layoutScale = scale;
    if (seeded) return;
    seeded = true;
    for (const { blob, profile } of entries) {
      blob.placeAt(simulation.view, ...profile.home);
      blob.seat();
    }
  }

  function tick(delta) {
    clock += delta;
    launchTime = Math.min(LAUNCH, launchTime + delta);
    if (simulation.selectedIndex >= 0 || simulation.paramTransitioning ||
        simulation.focusSettling || simulation.exitPhase !== "idle") {
      interrupted = true;
      for (const entry of entries) entry.visible = false;
      return;
    }

    if (interrupted) {
      // Let the existing exit transition return to the floating gallery.
      // Resume the recurring composition from there, after an idle interval.
      interrupted = false;
      elapsed = reducedMotion ? 0 : HOLD + OPEN;
    } else if (!reducedMotion) {
      elapsed = (elapsed + delta) % CYCLE;
    }

    const scale = Math.min(viewportWidth * 0.91 / OUTLINE[0], viewportHeight * 0.80 / OUTLINE[1]) / layoutScale;
    const time = reducedMotion ? 0 : clock;
    for (const [index, entry] of entries.entries()) {
      const weight = reducedMotion ? 1 : formationWeight(elapsed, index);
      entry.visible = weight > 0;
      if (!entry.visible) continue;
      const { blob, coordinates, frame, referenceFrame, targets, profile } = entry;
      const breathing = 1 + sinPhase(time, index) * 0.008;
      const path = Math.sin(Math.PI * weight);
      const driftX = (Math.sin(time * 0.85 + index * 1.1) * 2.4 + profile.arc[0] * path) * scale;
      const driftY = (Math.cos(time * 0.71 + index * 0.83) * 2.1 + profile.arc[1] * path) * scale;
      const middleX = (referenceFrame[0] - ORIGIN[0]) * scale + driftX;
      const middleY = (ORIGIN[1] - referenceFrame[1]) * scale + driftY;
      entry.center[0] = mix(blob.centerX, middleX, weight);
      entry.center[1] = mix(blob.centerY, middleY, weight);
      frame[0] = mix(blob.videoFrameCenterX, middleX, weight);
      frame[1] = mix(blob.videoFrameCenterY, middleY, weight);
      frame[2] = mix(blob.videoFrameHalfW, referenceFrame[2] * scale, weight);
      frame[3] = mix(blob.videoFrameHalfH, referenceFrame[3] * scale, weight);
      for (const [i, circle] of blob.circles.entries()) {
        const [x, y, radius] = targets[i];
        const offset = i * 3;
        coordinates[offset] = mix(circle.x, (x - ORIGIN[0]) * scale + driftX, weight);
        coordinates[offset + 1] = mix(circle.y, (ORIGIN[1] - y) * scale + driftY, weight);
        coordinates[offset + 2] = mix(circle.radius, radius * scale * breathing, weight);
      }
    }
  }

  function sinPhase(time, index) {
    return reducedMotion ? 0 : Math.sin(time * 1.42 + index * 0.65);
  }

  function draw({ circleTexture, metaTexture, centers, fits, minimum, maximum, stride }) {
    const launchProgress = ease(launchTime / LAUNCH);
    for (const [index, entry] of entries.entries()) {
      const { blob, coordinates, frame, visible } = entry;
      const launching = entry.launch && launchProgress < 1;
      if (!visible && !launching) continue;
      const [cx, cy, halfWidth, halfHeight] = visible ? frame : entry.launch.frame;
      const blend = visible ? 0 : launchProgress;
      const bounds = [Infinity, Infinity, -Infinity, -Infinity];
      const vector = index * 2;
      for (const [position, circle] of blob.circles.entries()) {
        const offset = position * 3;
        const texel = (index * stride + position) * 4;
        const x = visible ? coordinates[offset] : circle.x;
        const y = visible ? coordinates[offset + 1] : circle.y;
        const radius = visible ? coordinates[offset + 2] : mix(entry.launch.radii[position], circle.radius, launchProgress);
        if (visible) {
          circleTexture[texel] = circleTexture[texel + 2] = x * layoutScale;
          circleTexture[texel + 1] = circleTexture[texel + 3] = y * layoutScale;
        }
        metaTexture[texel] = radius * layoutScale;
        bounds[0] = Math.min(bounds[0], x - radius);
        bounds[1] = Math.min(bounds[1], y - radius);
        bounds[2] = Math.max(bounds[2], x + radius);
        bounds[3] = Math.max(bounds[3], y + radius);
      }
      centers[vector] = mix(cx * layoutScale, centers[vector], blend);
      centers[vector + 1] = mix(cy * layoutScale, centers[vector + 1], blend);
      fits[vector] = mix(halfWidth * layoutScale, fits[vector], blend);
      fits[vector + 1] = mix(halfHeight * layoutScale, fits[vector + 1], blend);
      minimum[vector] = bounds[0] * layoutScale;
      minimum[vector + 1] = bounds[1] * layoutScale;
      maximum[vector] = bounds[2] * layoutScale;
      maximum[vector + 1] = bounds[3] * layoutScale;
    }
  }

  function hitTest(x, y, defaultHitTest) {
    if (!entries.some((entry) => entry.visible)) return defaultHitTest();
    let total = 0;
    let strongest = 0;
    let selected = -1;
    for (const [index, { blob, visible, coordinates }] of entries.entries()) {
      let contribution = 0;
      for (const [i, circle] of blob.circles.entries()) {
        const offset = i * 3;
        const dx = x - (visible ? coordinates[offset] : circle.x);
        const dy = y - (visible ? coordinates[offset + 1] : circle.y);
        const radius = Math.max(1 / layoutScale, visible ? coordinates[offset + 2] : circle.radius);
        const weight = Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
        contribution += kernelGain * weight ** (falloff + 1);
      }
      total += contribution;
      if (contribution > strongest) {
        strongest = contribution;
        selected = index;
      }
    }
    return total >= threshold ? selected : -1;
  }

  function commitForSelection() {
    launchTime = 0;
    for (const entry of entries) {
      entry.launch = null;
      if (!entry.visible) continue;
      const { blob, coordinates, frame, center } = entry;
      blob.centerX = center[0];
      blob.centerY = center[1];
      entry.launch = { frame: [...frame], radii: [] };
      for (const [i, circle] of blob.circles.entries()) {
        const offset = i * 3;
        circle.x = circle.anchorX = coordinates[offset];
        circle.y = circle.anchorY = coordinates[offset + 1];
        circle.vx = circle.vy = 0;
        entry.launch.radii.push(coordinates[offset + 2]);
      }
      blob.updateCentroid();
      blob.updateBounds();
      entry.visible = false;
    }
  }

  return { resize, tick, draw, hitTest, commitForSelection };
}
