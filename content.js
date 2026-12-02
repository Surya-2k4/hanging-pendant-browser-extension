(() => {
  if (document.getElementById("pendant-container")) return;
  if (!(document.documentElement instanceof HTMLElement)) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const SVG_WIDTH = 440;
  const SVG_HEIGHT = 340;
  const ANCHOR = { x: SVG_WIDTH / 2, y: 3 };
  const REST_LENGTH = 105;
  const CHARM_SIZE = 56;
  const CHARM_COM_OFFSET = 24;
  const CHARM_HIT_RADIUS = 30;
  const CHAIN_HIT_RADIUS = 10;

  const container = document.createElement("div");
  container.id = "pendant-container";
  container.style.cssText = [
    "all: initial !important",
    "position: fixed !important",
    "top: 0 !important",
    "left: 50% !important",
    "transform: translateX(-50%) !important",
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
      filter: drop-shadow(1px 5px 3px rgba(0, 0, 0, 0.32));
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

  // Top ceiling mount anchored flush at top of tab
  const mountCap = document.createElementNS(svgNS, "path");
  mountCap.setAttribute("d", `M ${ANCHOR.x - 8} 0 A 8 5 0 0 0 ${ANCHOR.x + 8} 0 Z`);
  mountCap.setAttribute("fill", "#e2bd53");
  mountCap.setAttribute("stroke", "#7d5b0d");
  mountCap.setAttribute("stroke-width", "0.9");

  const mountLoop = document.createElementNS(svgNS, "circle");
  mountLoop.setAttribute("cx", String(ANCHOR.x));
  mountLoop.setAttribute("cy", String(ANCHOR.y));
  mountLoop.setAttribute("r", "3.2");
  mountLoop.setAttribute("fill", "none");
  mountLoop.setAttribute("stroke", "#e5c158");
  mountLoop.setAttribute("stroke-width", "2");

  // Layered metallic chain paths (supports natural slack curve & link texture)
  const chainBase = document.createElementNS(svgNS, "path");
  chainBase.setAttribute("fill", "none");
  chainBase.setAttribute("stroke", "#7a570a");
  chainBase.setAttribute("stroke-width", "3.2");
  chainBase.setAttribute("stroke-linecap", "round");

  const chainLinks = document.createElementNS(svgNS, "path");
  chainLinks.setAttribute("fill", "none");
  chainLinks.setAttribute("stroke", "#d9b44a");
  chainLinks.setAttribute("stroke-width", "2.3");
  chainLinks.setAttribute("stroke-dasharray", "3.4 1.6");
  chainLinks.setAttribute("stroke-linecap", "round");

  const chainGlint = document.createElementNS(svgNS, "path");
  chainGlint.setAttribute("fill", "none");
  chainGlint.setAttribute("stroke", "#fff8d6");
  chainGlint.setAttribute("stroke-width", "0.75");
  chainGlint.setAttribute("stroke-dasharray", "1.4 3.6");
  chainGlint.setAttribute("stroke-linecap", "round");
  chainGlint.setAttribute("opacity", "0.75");

  // Charm group pivoted at the jump ring (0, 0)
  const charmGroup = document.createElementNS(svgNS, "g");
  charmGroup.id = "pendant-charm";

  // Back jump ring (passes through top eyelet)
  const jumpRingBack = document.createElementNS(svgNS, "circle");
  jumpRingBack.setAttribute("cx", "0");
  jumpRingBack.setAttribute("cy", "2.5");
  jumpRingBack.setAttribute("r", "5.5");
  jumpRingBack.setAttribute("fill", "none");
  jumpRingBack.setAttribute("stroke", "#d9b44a");
  jumpRingBack.setAttribute("stroke-width", "2.4");

  // Native SVG <image> with format fallback and data-URL fallback for strict CSP sites
  const charmSources = ["charm.png", "charm.svg", "charm.webp", "charm.jpg"];
  let sourceIndex = 0;
  let triedDataFallback = false;

  const charmImg = document.createElementNS(svgNS, "image");
  charmImg.setAttribute("x", String(-CHARM_SIZE / 2));
  charmImg.setAttribute("y", "-4");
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

  // Front clasp arc so the jump ring visibly loops into the charm
  const jumpRingFront = document.createElementNS(svgNS, "path");
  jumpRingFront.setAttribute("d", "M -3.8 -1.6 A 5.5 5.5 0 0 1 3.8 -1.6");
  jumpRingFront.setAttribute("fill", "none");
  jumpRingFront.setAttribute("stroke", "#f2d675");
  jumpRingFront.setAttribute("stroke-width", "2.4");
  jumpRingFront.setAttribute("stroke-linecap", "round");

  // Invisible slightly wider hit target for reliable grabbing
  const hitArea = document.createElementNS(svgNS, "circle");
  hitArea.setAttribute("cx", "0");
  hitArea.setAttribute("cy", String(CHARM_COM_OFFSET));
  hitArea.setAttribute("r", String(CHARM_HIT_RADIUS));
  hitArea.setAttribute("fill", "transparent");

  charmGroup.appendChild(jumpRingBack);
  charmGroup.appendChild(charmImg);
  charmGroup.appendChild(jumpRingFront);
  charmGroup.appendChild(hitArea);

  pendantRoot.appendChild(chainBase);
  pendantRoot.appendChild(chainLinks);
  pendantRoot.appendChild(chainGlint);
  pendantRoot.appendChild(charmGroup);
  pendantRoot.appendChild(mountLoop);
  pendantRoot.appendChild(mountCap);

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
  const CHAIN_STIFFNESS = 0.22;
  const MAX_STRETCH = 65;
  const EQUILIBRIUM_LENGTH = REST_LENGTH + GRAVITY / CHAIN_STIFFNESS;
  const AIR_DAMPING = 0.976;
  const TILT_STIFFNESS = 0.14;
  const TILT_DAMPING = 0.86;
  const MAX_SPEED = 28;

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
    const whipX = clamp(-vel.x * 1.1, -14, 14);
    const ctrlX = (ANCHOR.x + pos.x) * 0.5 + whipX;
    const ctrlY = (ANCHOR.y + pos.y) * 0.5 + sagY;

    const pathD = `M ${ANCHOR.x} ${ANCHOR.y} Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${pos.x.toFixed(2)} ${pos.y.toFixed(2)}`;
    chainBase.setAttribute("d", pathD);
    chainLinks.setAttribute("d", pathD);
    chainGlint.setAttribute("d", pathD);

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

      // Torque around jump ring (0, 0) in SVG coordinates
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

    if (!isDragging) {
      const dx = pos.x - ANCHOR.x;
      const dy = pos.y - ANCHOR.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const ux = dx / dist;
      const uy = dy / dist;

      let fx = 0;
      let fy = GRAVITY;

      // Chain pulls only when taut (slack when compressed)
      if (dist > REST_LENGTH) {
        const stretch = Math.min(dist - REST_LENGTH, MAX_STRETCH);
        const tension = stretch * CHAIN_STIFFNESS;
        fx -= ux * tension;
        fy -= uy * tension;

        // Damp outward bounce slightly while keeping a natural spring rebound
        const radialVel = vel.x * ux + vel.y * uy;
        if (radialVel > 0) {
          const dampRadial = radialVel * 0.18;
          vel.x -= ux * dampRadial;
          vel.y -= uy * dampRadial;
        }
      }

      vel.x += fx * dt;
      vel.y += fy * dt;

      const damp = Math.pow(AIR_DAMPING, dt);
      vel.x *= damp;
      vel.y *= damp;

      vel.x = clamp(vel.x, -MAX_SPEED, MAX_SPEED);
      vel.y = clamp(vel.y, -MAX_SPEED, MAX_SPEED);

      pos.x += vel.x * dt;
      pos.y += vel.y * dt;

      // Hard tether cap so extreme flicks never over-extend the chain
      const newDx = pos.x - ANCHOR.x;
      const newDy = pos.y - ANCHOR.y;
      const newDist = Math.hypot(newDx, newDy);
      const maxLen = REST_LENGTH + MAX_STRETCH;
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

    // Secondary pendulum rotation on the jump ring
    const dx = pos.x - ANCHOR.x;
    const dy = pos.y - ANCHOR.y;
    const dist = Math.hypot(dx, dy);
    const cordAlignAngle = dist > 1 ? -Math.atan2(dx, dy) : 0;
    const inertiaTilt = clamp(accel.x * 0.22, -0.55, 0.55);
    const targetAngle = normalizeAngle(cordAlignAngle + inertiaTilt);

    const angleDiff = shortestAngleDiff(targetAngle, charmAngle);
    charmAngularVel += angleDiff * TILT_STIFFNESS * dt;
    charmAngularVel *= Math.pow(TILT_DAMPING, dt);
    charmAngle = normalizeAngle(charmAngle + charmAngularVel * dt);

    render();

    // Settle cleanly to rest to avoid wasting CPU on idle tabs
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

    // Fast viewport bounds check avoids unnecessary layout reads across the page
    if (!isDragging) {
      const halfW = SVG_WIDTH * 0.5 + 40;
      if (e.clientY > SVG_HEIGHT + 40 || Math.abs(e.clientX - window.innerWidth * 0.5) > halfW) {
        hasMouse = false;
        return;
      }
    }

    const rect = svg.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (isDragging) {
      let nextX = clamp(mx + dragOffset.x, 30, SVG_WIDTH - 30);
      let nextY = clamp(my + dragOffset.y, ANCHOR.y + 4, SVG_HEIGHT - 60);
      const ddx = nextX - ANCHOR.x;
      const ddy = nextY - ANCHOR.y;
      const dragDist = Math.hypot(ddx, ddy);
      const maxDragLen = REST_LENGTH + MAX_STRETCH;
      if (dragDist > maxDragLen) {
        const scale = maxDragLen / dragDist;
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
