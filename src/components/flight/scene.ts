import * as T from "three";
import { buildBiplane } from "./biplane";

const { lerp, smoothstep, damp } = T.MathUtils;

export function startFlight(canvas: HTMLCanvasElement, trigger: HTMLButtonElement) {
  const hero = document.getElementById("home");
  const stops = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"));
  const destination = document.getElementById("contact");
  if (!hero || !destination || !stops.length) return;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.z = 14;
  const { plane, animate } = buildBiplane();
  const pivot = new T.Group();
  pivot.add(plane);
  scene.add(pivot);
  const sun = new T.DirectionalLight("rgb(255,236,200)", 2.82);
  sun.position.set(-5, 8, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.015;
  sun.shadow.bias = -0.00012;
  Object.assign(sun.shadow.camera, {
    left: -4.5,
    right: 4.5,
    top: 4.5,
    bottom: -4.5,
    near: 1,
    far: 23,
  });
  const rim = new T.DirectionalLight("rgb(255,240,206)", 2.2);
  rim.position.set(4, 4, -5);
  scene.add(sun, rim, new T.HemisphereLight("rgb(255,246,238)", "rgb(144,172,229)", 1.94));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  let width = 0;
  let height = 0;
  let side = 0;
  let homeHeight = 0;
  let finish = 0;
  let points: number[] = [];
  let tx = 0;
  let ty = 0;
  let mx = 0;
  let my = 0;
  let t = 0;
  let last = 0;
  let roll = -10;
  let frame = 0;
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const measure = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    side = canvas.offsetWidth;
    const top = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;
    homeHeight = hero.offsetHeight;
    points = stops.map((el) => top(el) + el.offsetHeight / 2 - height / 2);
    finish = top(destination) + destination.offsetHeight - height;
    const resolution = Math.min(1360, Math.ceil(side * window.devicePixelRatio));
    renderer.setSize(resolution, resolution, false);
  };

  function draw(now: number) {
    frame = 0;
    const scroll = Math.max(0, window.scrollY);
    const mobile = width <= 760 && !(height <= 540 && width > height);
    const end = points[points.length - 1];
    const arrival = smoothstep(scroll, finish - height * 0.76, finish);
    const fade = 1 - smoothstep(scroll, end, end + height * 0.55);
    canvas.style.opacity = String(fade + arrival);
    if (document.hidden || (!fade && !arrival)) return;
    const dt = Math.min(0.12, (now - last) * 0.001);
    last = now;
    t += dt;
    mx = damp(mx, tx, 4, dt);
    my = damp(my, ty, 4, dt);
    const intro = smoothstep(scroll, 0, Math.min(homeHeight, points[0]));
    let leg = 0;
    for (let i = 1; i < points.length; i++) leg += smoothstep(scroll, points[i - 1], points[i]);
    const heading = Math.sin(leg * Math.PI);
    const dive = intro * (1 - arrival);
    const bank = 0.062 * Math.sin(t * 1.3) + my * 0.14;
    const spin = smoothstep(t - roll, 0, 1.22);
    const loop = Math.sin(spin * Math.PI);
    const swing = Math.cos(leg * Math.PI);
    pivot.scale.setScalar(1 - 0.065 * dive - 0.08 * loop);
    const homeX = mobile ? 0.5 : 0.688;
    const homeY = mobile ? 0.61 : 0.477;
    const x = lerp(
      lerp(homeX, mobile ? 0.5 + 0.34 * swing : 0.5 + 0.219 * swing, intro),
      mobile ? 0.5 : 0.76,
      arrival,
    );
    const y = lerp(
      lerp(homeY * homeHeight, (mobile ? 0.165 : 0.51) * height, intro),
      height * (mobile ? 0.56 : 0.36),
      arrival,
    );
    const scale = lerp(lerp(1, mobile ? 0.22 : 0.36, intro), mobile ? 0.62 : 0.64, arrival);
    canvas.style.transform = `translate3d(${x * width - side / 2}px,${y - side / 2}px,0) scale(${scale})`;
    pivot.position.set(mx * 0.17, Math.sin(t * 1.48) * 0.091 - my * 0.17 + loop * 0.47, 0);
    pivot.rotation.set(
      lerp(0.23, Math.PI / 2, dive),
      (0.61 + mx * 0.165) * (1 - dive),
      lerp(-0.14 + my * 0.065, Math.PI / 2 - heading * 0.87, dive),
      "ZXY",
    );
    plane.rotation.x = bank + 0.1 * (1 - dive) + heading * 0.41 + spin * 2 * Math.PI;
    animate(t, bank);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const observer = new ResizeObserver(() => {
    measure();
    wake();
  });
  observer.observe(hero);
  observer.observe(canvas);
  observer.observe(document.body);
  window.addEventListener("scroll", wake, { ...options, passive: true });
  document.addEventListener("visibilitychange", wake, options);
  window.addEventListener(
    "pointermove",
    (e) => {
      tx = (e.clientX / width) * 2 - 1;
      ty = (e.clientY / height) * 2 - 1;
    },
    options,
  );
  trigger.addEventListener(
    "click",
    () => {
      if (t - roll > 1.22) roll = t;
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      trigger.hidden = true;
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      trigger.hidden = false;
      wake();
    },
    options,
  );
  measure();
  draw(performance.now());
  trigger.hidden = false;
  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    scene.traverse((object) => {
      if (object instanceof T.Mesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
    sun.shadow.dispose();
    renderer.dispose();
  };
}
