(() => {
  if (document.getElementById("pendant-container")) return;
  if (!(document.documentElement instanceof HTMLElement)) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const SVG_WIDTH = 440;
  const SVG_HEIGHT = 520;
  const ANCHOR = { x: 115, y: 12 };
  const REST_LENGTH = 105;
  const CHARM_SIZE = 56;
  const CHARM_COM_OFFSET = 26;
  const CHARM_HIT_RADIUS = 30;
  const CHAIN_HIT_RADIUS = 10;
  const LINK_COUNT = 24;

  const container = document.createElement("div");
  container.id = "pendant-container";
  container.style.cssText = [
    "all: initial !important",
    "position: fixed !important",
    "top: 0 !important",
    "left: 0 !important",
    `width: ${SVG_WIDTH}px !important`,
    `height: ${SVG_HEIGHT}px !important`,
    "margin: 0 !important",
    "padding: 0 !important",
    "border: none !important",
    "background: transparent !important",
    "box-shadow: none !important",
    "overflow: visible !important",
    "pointer-events: none !important",
    "z-index: 2147483647 !important",
    "display: block !important"
  ].join("; ");

  // Shadow DOM isolates SVG & styles from host website CSS and <base> quirks
  const shadow = container.attachShadow ? container.attachShadow({ mode: "open" }) : container;

  const shadowStyle = document.createElement("style");
  shadowStyle.textContent = `
    :host {
      display: block;
      pointer-events: none;
      overflow: visible;
    }
    svg {
      display: block;
      width: ${SVG_WIDTH}px;
      height: ${SVG_HEIGHT}px;
      overflow: visible;
      pointer-events: none;
      filter: drop-shadow(1px 5px 3.5px rgba(0, 0, 0, 0.34));
    }
    #pendant-charm {
      pointer-events: auto;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }
    #pendant-charm:active,
    #pendant-charm.is-dragging {
      cursor: grabbing;
    }
  `;
  shadow.appendChild(shadowStyle);

  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", String(SVG_WIDTH));
  svg.setAttribute("height", String(SVG_HEIGHT));
  svg.setAttribute("viewBox", `0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`);

  // Direct colors (no url(#...) refs, so <base href="..."> on pages cannot break rendering)
  const pendantRoot = document.createElementNS(svgNS, "g");

  // Realistic top brass bracket hanger flush at top edge of viewport
  const hangerGroup = document.createElementNS(svgNS, "g");

  const mountPlateShadow = document.createElementNS(svgNS, "rect");
  mountPlateShadow.setAttribute("x", String(ANCHOR.x - 15));
  mountPlateShadow.setAttribute("y", "0");
  mountPlateShadow.setAttribute("width", "30");
  mountPlateShadow.setAttribute("height", "4.5");
  mountPlateShadow.setAttribute("rx", "1.5");
  mountPlateShadow.setAttribute("fill", "#6e4e08");

  const mountPlate = document.createElementNS(svgNS, "rect");
  mountPlate.setAttribute("x", String(ANCHOR.x - 14));
  mountPlate.setAttribute("y", "0");
  mountPlate.setAttribute("width", "28");
  mountPlate.setAttribute("height", "3.4");
  mountPlate.setAttribute("rx", "1.2");
  mountPlate.setAttribute("fill", "#e2bd53");

  const mountHighlight = document.createElementNS(svgNS, "line");
  mountHighlight.setAttribute("x1", String(ANCHOR.x - 12));
  mountHighlight.setAttribute("y1", "1");
  mountHighlight.setAttribute("x2", String(ANCHOR.x + 12));
  mountHighlight.setAttribute("y2", "1");
  mountHighlight.setAttribute("stroke", "#fff3be");
  mountHighlight.setAttribute("stroke-width", "0.8");
  mountHighlight.setAttribute("stroke-linecap", "round");

  [-9, 9].forEach((offset) => {
    const rivet = document.createElementNS(svgNS, "circle");
    rivet.setAttribute("cx", String(ANCHOR.x + offset));
    rivet.setAttribute("cy", "2");
    rivet.setAttribute("r", "1.1");
    rivet.setAttribute("fill", "#7d5b0d");
    const rivetGlint = document.createElementNS(svgNS, "circle");
    rivetGlint.setAttribute("cx", String(ANCHOR.x + offset - 0.3));
    rivetGlint.setAttribute("cy", "1.7");
    rivetGlint.setAttribute("r", "0.45");
    rivetGlint.setAttribute("fill", "#fff5c8");
    hangerGroup.appendChild(rivet);
    hangerGroup.appendChild(rivetGlint);
  });

  const mountCollar = document.createElementNS(svgNS, "path");
  mountCollar.setAttribute(
    "d",
    `M ${ANCHOR.x - 6.5} 3.5 Q ${ANCHOR.x} 3.5 ${ANCHOR.x + 6.5} 3.5 L ${ANCHOR.x + 2.8} 8.4 L ${ANCHOR.x - 2.8} 8.4 Z`
  );
  mountCollar.setAttribute("fill", "#cfa538");
  mountCollar.setAttribute("stroke", "#7d5b0d");
  mountCollar.setAttribute("stroke-width", "0.75");

  const swivelEyeRim = document.createElementNS(svgNS, "circle");
  swivelEyeRim.setAttribute("cx", String(ANCHOR.x));
  swivelEyeRim.setAttribute("cy", String(ANCHOR.y));
  swivelEyeRim.setAttribute("r", "3.8");
  swivelEyeRim.setAttribute("fill", "none");
  swivelEyeRim.setAttribute("stroke", "#7d5b0d");
  swivelEyeRim.setAttribute("stroke-width", "2.6");

  const swivelEye = document.createElementNS(svgNS, "circle");
  swivelEye.setAttribute("cx", String(ANCHOR.x));
  swivelEye.setAttribute("cy", String(ANCHOR.y));
  swivelEye.setAttribute("r", "3.8");
  swivelEye.setAttribute("fill", "none");
  swivelEye.setAttribute("stroke", "#ebd06b");
  swivelEye.setAttribute("stroke-width", "1.7");

  const swivelGlint = document.createElementNS(svgNS, "path");
  swivelGlint.setAttribute(
    "d",
    `M ${ANCHOR.x - 2.8} ${ANCHOR.y - 1.5} A 3.6 3.6 0 0 1 ${ANCHOR.x + 1.5} ${ANCHOR.y - 3.1}`
  );
  swivelGlint.setAttribute("fill", "none");
  swivelGlint.setAttribute("stroke", "#fff8d6");
  swivelGlint.setAttribute("stroke-width", "0.75");
  swivelGlint.setAttribute("stroke-linecap", "round");

  hangerGroup.appendChild(mountCollar);
  hangerGroup.appendChild(mountPlateShadow);
  hangerGroup.appendChild(mountPlate);
  hangerGroup.appendChild(mountHighlight);
  hangerGroup.appendChild(swivelEyeRim);
  hangerGroup.appendChild(swivelEye);
  hangerGroup.appendChild(swivelGlint);

  // Continuous metallic core strand (keeps chain seamless even at full half-screen pull)
  const chainCoreShadow = document.createElementNS(svgNS, "path");
  chainCoreShadow.setAttribute("fill", "none");
  chainCoreShadow.setAttribute("stroke", "#745208");
  chainCoreShadow.setAttribute("stroke-width", "2.1");
  chainCoreShadow.setAttribute("stroke-linecap", "round");

  const chainCoreGold = document.createElementNS(svgNS, "path");
  chainCoreGold.setAttribute("fill", "none");
  chainCoreGold.setAttribute("stroke", "#d4af37");
  chainCoreGold.setAttribute("stroke-width", "1.2");
  chainCoreGold.setAttribute("stroke-linecap", "round");

  // Pooled individual interlocking oval jewelry links positioned along the Bezier curve
  const chainLinksGroup = document.createElementNS(svgNS, "g");
  const chainLinkNodes = [];
  for (let i = 0; i < LINK_COUNT; i++) {
    const linkG = document.createElementNS(svgNS, "g");
    const isFrontOval = i % 2 === 0;

    if (isFrontOval) {
      const rim = document.createElementNS(svgNS, "ellipse");
      rim.setAttribute("cx", "0");
      rim.setAttribute("cy", "0");
      rim.setAttribute("rx", "2.1");
      rim.setAttribute("ry", "3.9");
      rim.setAttribute("fill", "none");
      rim.setAttribute("stroke", "#735108");
      rim.setAttribute("stroke-width", "1.6");

      const body = document.createElementNS(svgNS, "ellipse");
      body.setAttribute("cx", "0");
      body.setAttribute("cy", "0");
      body.setAttribute("rx", "2.1");
      body.setAttribute("ry", "3.9");
      body.setAttribute("fill", "none");
      body.setAttribute("stroke", "#e5c158");
      body.setAttribute("stroke-width", "1.05");

      const glint = document.createElementNS(svgNS, "path");
      glint.setAttribute("d", "M -1.5 -2.2 A 2.1 3.9 0 0 1 0.8 -3.4");
      glint.setAttribute("fill", "none");
      glint.setAttribute("stroke", "#fff8d6");
      glint.setAttribute("stroke-width", "0.55");
      glint.setAttribute("stroke-linecap", "round");

      linkG.appendChild(rim);
      linkG.appendChild(body);
      linkG.appendChild(glint);
    } else {
      const sideRim = document.createElementNS(svgNS, "line");
      sideRim.setAttribute("x1", "0");
      sideRim.setAttribute("y1", "-3.4");
      sideRim.setAttribute("x2", "0");
      sideRim.setAttribute("y2", "3.4");
      sideRim.setAttribute("stroke", "#735108");
      sideRim.setAttribute("stroke-width", "2.2");
      sideRim.setAttribute("stroke-linecap", "round");

      const sideBody = document.createElementNS(svgNS, "line");
      sideBody.setAttribute("x1", "0");
      sideBody.setAttribute("y1", "-3.2");
      sideBody.setAttribute("x2", "0");
      sideBody.setAttribute("y2", "3.2");
      sideBody.setAttribute("stroke", "#f2d675");
      sideBody.setAttribute("stroke-width", "1.3");
      sideBody.setAttribute("stroke-linecap", "round");

      const sideGlint = document.createElementNS(svgNS, "line");
      sideGlint.setAttribute("x1", "-0.3");
      sideGlint.setAttribute("y1", "-2.2");
      sideGlint.setAttribute("x2", "-0.3");
      sideGlint.setAttribute("y2", "0.8");
      sideGlint.setAttribute("stroke", "#fffbe6");
      sideGlint.setAttribute("stroke-width", "0.55");
      sideGlint.setAttribute("stroke-linecap", "round");

      linkG.appendChild(sideRim);
      linkG.appendChild(sideBody);
      linkG.appendChild(sideGlint);
    }

    chainLinksGroup.appendChild(linkG);
    chainLinkNodes.push(linkG);
  }

  // Charm group pivoted at the bail ring (0, 0)
  const charmGroup = document.createElementNS(svgNS, "g");
  charmGroup.id = "pendant-charm";

  // Top jump ring connecting chain to bail
  const jumpRingRim = document.createElementNS(svgNS, "circle");
  jumpRingRim.setAttribute("cx", "0");
  jumpRingRim.setAttribute("cy", "2.4");
  jumpRingRim.setAttribute("r", "5.2");
  jumpRingRim.setAttribute("fill", "none");
  jumpRingRim.setAttribute("stroke", "#735108");
  jumpRingRim.setAttribute("stroke-width", "2.8");

  const jumpRingBack = document.createElementNS(svgNS, "circle");
  jumpRingBack.setAttribute("cx", "0");
  jumpRingBack.setAttribute("cy", "2.4");
  jumpRingBack.setAttribute("r", "5.2");
  jumpRingBack.setAttribute("fill", "none");
  jumpRingBack.setAttribute("stroke", "#e5c158");
  jumpRingBack.setAttribute("stroke-width", "1.9");

  // Native SVG <image> with format fallback and data-URL fallback for strict CSP sites
  const charmSources = ["charm.png", "charm.svg", "charm.webp", "charm.jpg"];
  let sourceIndex = 0;
  let triedDataFallback = false;

  const charmImg = document.createElementNS(svgNS, "image");
  charmImg.setAttribute("x", String(-CHARM_SIZE / 2));
  charmImg.setAttribute("y", "-2");
  charmImg.setAttribute("width", String(CHARM_SIZE));
  charmImg.setAttribute("height", String(CHARM_SIZE));
  charmImg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  charmImg.setAttribute("href", chrome.runtime.getURL(charmSources[0]));
  charmImg.addEventListener("error", async () => {
    sourceIndex += 1;
    if (sourceIndex < charmSources.length) {
      charmImg.setAttribute("href", chrome.runtime.getURL(charmSources[sourceIndex]));
      return;
    }
    if (triedDataFallback) return;
    triedDataFallback = true;
    for (const name of charmSources) {
      try {
        const res = await fetch(chrome.runtime.getURL(name));
        if (!res.ok) continue;
        const blob = await res.blob();
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        charmImg.setAttribute("href", String(dataUrl));
        break;
      } catch {
        // Try next resource name
      }
    }
  });

  // Teardrop pinch bail & front clasp highlight gripping the top of the charm
  const pinchBail = document.createElementNS(svgNS, "path");
  pinchBail.setAttribute("d", "M -2.6 1.5 Q 0 -1.5 2.6 1.5 L 1.8 8.2 Q 0 9.6 -1.8 8.2 Z");
  pinchBail.setAttribute("fill", "#e2bd53");
  pinchBail.setAttribute("stroke", "#735108");
  pinchBail.setAttribute("stroke-width", "0.8");

  const pinchBailGlint = document.createElementNS(svgNS, "line");
  pinchBailGlint.setAttribute("x1", "-0.6");
  pinchBailGlint.setAttribute("y1", "1.6");
  pinchBailGlint.setAttribute("x2", "-0.4");
  pinchBailGlint.setAttribute("y2", "7.4");
  pinchBailGlint.setAttribute("stroke", "#fff6cc");
  pinchBailGlint.setAttribute("stroke-width", "0.75");
  pinchBailGlint.setAttribute("stroke-linecap", "round");

  const jumpRingFront = document.createElementNS(svgNS, "path");
  jumpRingFront.setAttribute("d", "M -3.8 -1.5 A 5.2 5.2 0 0 1 3.8 -1.5");
  jumpRingFront.setAttribute("fill", "none");
  jumpRingFront.setAttribute("stroke", "#fff3be");
  jumpRingFront.setAttribute("stroke-width", "1.2");
  jumpRingFront.setAttribute("stroke-linecap", "round");

  // Invisible slightly wider hit target for reliable grabbing
  const hitArea = document.createElementNS(svgNS, "circle");
  hitArea.setAttribute("cx", "0");
  hitArea.setAttribute("cy", String(CHARM_COM_OFFSET));
  hitArea.setAttribute("r", String(CHARM_HIT_RADIUS));
  hitArea.setAttribute("fill", "transparent");

  charmGroup.appendChild(jumpRingRim);
  charmGroup.appendChild(jumpRingBack);
  charmGroup.appendChild(charmImg);
  charmGroup.appendChild(pinchBail);
  charmGroup.appendChild(pinchBailGlint);
  charmGroup.appendChild(jumpRingFront);
  charmGroup.appendChild(hitArea);

  pendantRoot.appendChild(chainCoreShadow);
  pendantRoot.appendChild(chainCoreGold);
  pendantRoot.appendChild(chainLinksGroup);
  pendantRoot.appendChild(charmGroup);
  pendantRoot.appendChild(hangerGroup);

  svg.appendChild(pendantRoot);
  shadow.appendChild(svg);

  function mountContainer() {
    if (!container.isConnected && document.documentElement) {
      document.documentElement.appendChild(container);
    }
  }
  mountContainer();

  // Keep pendant attached if a heavy SPA or hydration rewrites root children
  if (typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver(() => {
      if (!container.isConnected && document.documentElement) {
        document.documentElement.appendChild(container);
      }
    });
    observer.observe(document.documentElement, { childList: true });
  }

  // Physics state
  const GRAVITY = 0.42;
  const CHAIN_STIFFNESS = 0.075;
  const EQUILIBRIUM_LENGTH = REST_LENGTH + GRAVITY / CHAIN_STIFFNESS;
  const AIR_DAMPING = 0.978;
  const TILT_STIFFNESS = 0.14;
  const TILT_DAMPING = 0.85;
  const MAX_SPEED = 28;

  function getMaxChainLength() {
    const vh = window.innerHeight || 800;
    return Math.max(REST_LENGTH + 90, Math.round(vh * 0.5) - ANCHOR.y - 16);
  }

  let pos = { x: ANCHOR.x, y: ANCHOR.y + EQUILIBRIUM_LENGTH };
  let prevPos = { x: pos.x, y: pos.y };
  let vel = { x: 0, y: 0 };
  let accel = { x: 0, y: 0 };

  let charmAngle = 0;
  let charmAngularVel = 0;

  let isEnabled = true;
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let dragVel = { x: 0, y: 0 };

  let hasMouse = false;
  let lastMouse = { x: 0, y: 0 };

  let rafId = null;
  let lastFrameTime = performance.now();

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function normalizeAngle(rad) {
    let a = (rad + Math.PI) % (2 * Math.PI);
    if (a < 0) a += 2 * Math.PI;
    return a - Math.PI;
  }

  function shortestAngleDiff(target, current) {
    return normalizeAngle(target - current);
  }

  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-6) return { x: ax, y: ay, t: 0 };
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return { x: ax + abx * t, y: ay + aby * t, t };
  }

  function getCharmCenter() {
    return {
      x: pos.x - CHARM_COM_OFFSET * Math.sin(charmAngle),
      y: pos.y + CHARM_COM_OFFSET * Math.cos(charmAngle)
    };
  }

  function render() {
    const dx = pos.x - ANCHOR.x;
    const dy = pos.y - ANCHOR.y;
    const dist = Math.hypot(dx, dy);

    // Curve chain naturally when slack or lagging during fast swings
    const slack = Math.max(0, REST_LENGTH - dist);
    const sagY = Math.min(26, slack * 0.55);
    const whipX = clamp(-vel.x * 1.1, -16, 16);
    const ctrlX = (ANCHOR.x + pos.x) * 0.5 + whipX;
    const ctrlY = (ANCHOR.y + pos.y) * 0.5 + sagY;

    const pathD = `M ${ANCHOR.x} ${ANCHOR.y} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${pos.x.toFixed(2)} ${pos.y.toFixed(2)}`;
    chainCoreShadow.setAttribute("d", pathD);
    chainCoreGold.setAttribute("d", pathD);

    // Distribute interlocking oval links evenly along the quadratic Bezier curve
    for (let i = 0; i < LINK_COUNT; i++) {
      const t = (i + 0.6) / (LINK_COUNT + 0.2);
      const mt = 1 - t;
      const lx = mt * mt * ANCHOR.x + 2 * mt * t * ctrlX + t * t * pos.x;
      const ly = mt * mt * ANCHOR.y + 2 * mt * t * ctrlY + t * t * pos.y;

      const tx = 2 * mt * (ctrlX - ANCHOR.x) + 2 * t * (pos.x - ctrlX);
      const ty = 2 * mt * (ctrlY - ANCHOR.y) + 2 * t * (pos.y - ctrlY);
      const linkAngleDeg = (Math.atan2(ty, tx) * 180) / Math.PI - 90;

      chainLinkNodes[i].setAttribute(
        "transform",
        `translate(${lx.toFixed(2)}, ${ly.toFixed(2)}) rotate(${linkAngleDeg.toFixed(1)})`
      );
    }

    const angleDeg = (charmAngle * 180) / Math.PI;
    charmGroup.setAttribute(
      "transform",
      `translate(${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`
    );
  }

  function startLoop() {
    if (rafId !== null || !isEnabled || document.hidden) return;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function applyMouseTouch(mx, my, pmx, pmy) {
    const rawMdx = mx - pmx;
    const rawMdy = my - pmy;
    const mdx = clamp(rawMdx, -40, 40);
    const mdy = clamp(rawMdy, -40, 40);

    const center = getCharmCenter();
    const hitCharm = closestPointOnSegment(center.x, center.y, pmx, pmy, mx, my);
    const distToCharm = Math.hypot(center.x - hitCharm.x, center.y - hitCharm.y);

    if (distToCharm < CHARM_HIT_RADIUS) {
      const nx = distToCharm > 0.5 ? (center.x - hitCharm.x) / distToCharm : (mdx >= 0 ? 1 : -1);
      const ny = distToCharm > 0.5 ? (center.y - hitCharm.y) / distToCharm : 0;

      const overlap = CHARM_HIT_RADIUS - distToCharm;
      const pushWeight = 0.42;
      const repulseWeight = 0.085;

      const impulseX = mdx * pushWeight + nx * overlap * repulseWeight;
      const impulseY = mdy * pushWeight + ny * overlap * repulseWeight;

      vel.x = clamp(vel.x + impulseX, -MAX_SPEED, MAX_SPEED);
      vel.y = clamp(vel.y + impulseY, -MAX_SPEED, MAX_SPEED);

      // Torque around bail pivot (0, 0) in SVG coordinates
      const leverX = hitCharm.x - pos.x;
      const leverY = hitCharm.y - pos.y;
      const torque = leverX * impulseY - leverY * impulseX;
      charmAngularVel = clamp(charmAngularVel + torque * 0.0028, -0.32, 0.32);

      startLoop();
      return;
    }

    // Also react softly when the cursor brushes across the hanging chain
    const chainClosest = closestPointOnSegment(mx, my, ANCHOR.x, ANCHOR.y, pos.x, pos.y);
    const distToChain = Math.hypot(mx - chainClosest.x, my - chainClosest.y);
    if (distToChain < CHAIN_HIT_RADIUS && chainClosest.t > 0.12) {
      const scale = 0.24 * chainClosest.t;
      vel.x = clamp(vel.x + mdx * scale, -MAX_SPEED, MAX_SPEED);
      vel.y = clamp(vel.y + mdy * scale, -MAX_SPEED, MAX_SPEED);
      startLoop();
    }
  }

  function animate(now) {
    rafId = null;
    if (!isEnabled || document.hidden) return;

    const dt = clamp((now - lastFrameTime) / 16.6667, 0.1, 2.2);
    lastFrameTime = now;

    const oldVelX = vel.x;
    const oldVelY = vel.y;
    const maxLen = getMaxChainLength();

    if (!isDragging) {
      const dx = pos.x - ANCHOR.x;
      const dy = pos.y - ANCHOR.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const ux = dx / dist;
      const uy = dy / dist;

      let fx = 0;
      let fy = GRAVITY;

      // Chain pulls smoothly when taut (slack when compressed)
      if (dist > REST_LENGTH) {
        const stretch = dist - REST_LENGTH;
        const tension = Math.min(stretch * CHAIN_STIFFNESS, 13);
        fx -= ux * tension;
        fy -= uy * tension;

        // Damp radial rebound so big half-screen pulls snap back smoothly and settle
        const radialVel = vel.x * ux + vel.y * uy;
        if (radialVel > 0) {
          const dampRadial = radialVel * 0.2;
          vel.x -= ux * dampRadial;
          vel.y -= uy * dampRadial;
        }
      }

      vel.x += fx * dt;
      vel.y += fy * dt;

      const damp = Math.pow(AIR_DAMPING, dt);
      vel.x *= damp;
      vel.y *= damp;

      if (dist > REST_LENGTH + 15) {
        vel.y *= Math.pow(0.97, dt);
      }

      vel.x = clamp(vel.x, -MAX_SPEED, MAX_SPEED);
      vel.y = clamp(vel.y, -MAX_SPEED, MAX_SPEED);

      pos.x += vel.x * dt;
      pos.y += vel.y * dt;

      // Keep pendant within viewport and half-screen tether limit
      if (pos.y < ANCHOR.y + 4) {
        pos.y = ANCHOR.y + 4;
        if (vel.y < 0) vel.y *= -0.2;
      }

      const newDx = pos.x - ANCHOR.x;
      const newDy = pos.y - ANCHOR.y;
      const newDist = Math.hypot(newDx, newDy);
      if (newDist > maxLen) {
        const scale = maxLen / newDist;
        pos.x = ANCHOR.x + newDx * scale;
        pos.y = ANCHOR.y + newDy * scale;
      }

      accel.x = (vel.x - oldVelX) / dt;
      accel.y = (vel.y - oldVelY) / dt;
    } else {
      accel.x = (pos.x - prevPos.x) * 0.25;
      accel.y = 0;
      const dragDecay = Math.pow(0.75, dt);
      dragVel.x *= dragDecay;
      dragVel.y *= dragDecay;
    }

    prevPos.x = pos.x;
    prevPos.y = pos.y;

    // Secondary pendulum rotation on the bail, always returning upright (0 deg) at rest
    const dx = pos.x - ANCHOR.x;
    const dy = pos.y - ANCHOR.y;
    const dist = Math.hypot(dx, dy);
    const cordAlignAngle = dist > 1 ? clamp(-Math.atan2(dx, Math.max(dy, 12)) * 0.85, -1.05, 1.05) : 0;
    const inertiaTilt = clamp(accel.x * 0.22, -0.55, 0.55);
    const targetAngle = normalizeAngle(cordAlignAngle + inertiaTilt);

    const angleDiff = shortestAngleDiff(targetAngle, charmAngle);
    charmAngularVel += angleDiff * TILT_STIFFNESS * dt;
    charmAngularVel *= Math.pow(TILT_DAMPING, dt);
    charmAngle = normalizeAngle(charmAngle + charmAngularVel * dt);

    render();

    // Settle cleanly in dead-straight upright position
    const restY = ANCHOR.y + EQUILIBRIUM_LENGTH;
    const isAtRest =
      !isDragging &&
      Math.hypot(pos.x - ANCHOR.x, pos.y - restY) < 0.08 &&
      Math.hypot(vel.x, vel.y) < 0.04 &&
      Math.abs(charmAngle) < 0.004 &&
      Math.abs(charmAngularVel) < 0.004;

    if (isAtRest) {
      pos.x = ANCHOR.x;
      pos.y = restY;
      vel.x = 0;
      vel.y = 0;
      accel.x = 0;
      accel.y = 0;
      charmAngle = 0;
      charmAngularVel = 0;
      render();
      return;
    }

    rafId = requestAnimationFrame(animate);
  }

  charmGroup.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    const rect = svg.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    isDragging = true;
    dragOffset.x = pos.x - mx;
    dragOffset.y = pos.y - my;
    dragVel.x = 0;
    dragVel.y = 0;
    vel.x = 0;
    vel.y = 0;
    charmGroup.classList.add("is-dragging");
    startLoop();
    e.preventDefault();
  });

  window.addEventListener("mousemove", (e) => {
    if (!isEnabled || document.hidden) return;

    const maxLen = getMaxChainLength();

    // Fast viewport bounds check avoids unnecessary layout reads across the page
    if (!isDragging) {
      const maxReach = maxLen + CHARM_SIZE + 60;
      if (e.clientY > ANCHOR.y + maxReach || e.clientX > ANCHOR.x + maxReach) {
        hasMouse = false;
        return;
      }
    }

    const rect = svg.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (isDragging) {
      const maxX = Math.max(SVG_WIDTH - 30, (window.innerWidth || 1000) - 36);
      const maxY = Math.max(ANCHOR.y + maxLen, (window.innerHeight || 800) - 36);
      let nextX = clamp(mx + dragOffset.x, 30, maxX);
      let nextY = clamp(my + dragOffset.y, ANCHOR.y + 4, maxY);
      const ddx = nextX - ANCHOR.x;
      const ddy = nextY - ANCHOR.y;
      const dragDist = Math.hypot(ddx, ddy);
      if (dragDist > maxLen) {
        const scale = maxLen / dragDist;
        nextX = ANCHOR.x + ddx * scale;
        nextY = ANCHOR.y + ddy * scale;
      }
      dragVel.x = clamp((nextX - pos.x) * 0.65, -MAX_SPEED, MAX_SPEED);
      dragVel.y = clamp((nextY - pos.y) * 0.65, -MAX_SPEED, MAX_SPEED);
      pos.x = nextX;
      pos.y = nextY;
      lastMouse.x = mx;
      lastMouse.y = my;
      hasMouse = true;
      startLoop();
      return;
    }

    if (!hasMouse) {
      lastMouse.x = mx;
      lastMouse.y = my;
      hasMouse = true;
      applyMouseTouch(mx, my, mx, my);
      return;
    }

    applyMouseTouch(mx, my, lastMouse.x, lastMouse.y);
    lastMouse.x = mx;
    lastMouse.y = my;
  }, { passive: true });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    charmGroup.classList.remove("is-dragging");
    vel.x = dragVel.x;
    vel.y = dragVel.y;
    dragVel.x = 0;
    dragVel.y = 0;
    startLoop();
  }

  window.addEventListener("mouseup", endDrag);
  window.addEventListener("blur", endDrag);

  document.addEventListener("visibilitychange", () => {
    hasMouse = false;
    if (document.hidden) {
      endDrag();
      stopLoop();
    } else if (isEnabled) {
      mountContainer();
      render();
    }
  });

  function updateVisibility(enabled) {
    isEnabled = Boolean(enabled);
    if (isEnabled) {
      mountContainer();
      container.removeAttribute("data-pendant-hidden");
      container.style.setProperty("display", "block", "important");
      render();
      startLoop();
    } else {
      container.setAttribute("data-pendant-hidden", "true");
      container.style.setProperty("display", "none", "important");
      endDrag();
      stopLoop();
    }
  }

  chrome.storage.local.get("pendantEnabled", (result = {}) => {
    const enabled = result.pendantEnabled === undefined ? true : result.pendantEnabled;
    updateVisibility(enabled);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.pendantEnabled) {
      updateVisibility(changes.pendantEnabled.newValue);
    }
  });

  // Initial render at rest
  render();
})();
