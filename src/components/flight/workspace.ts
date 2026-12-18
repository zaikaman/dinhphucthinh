import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildDesk } from "./desk";
import { updateApproach } from "./descent";
import { buildBiplane } from "./biplane";
import type { Area } from "./Pilot";

const { smoothstep, damp, lerp } = T.MathUtils;

export function mountDesk(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  setReady: (val: boolean) => void,
) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 80);
  const room = new T.Scene();
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const skyLight = pmrem.fromScene(studio, 0.04);
  room.environment = skyLight.texture;
  room.environmentIntensity = 0.42;
  studio.dispose();
  pmrem.dispose();
  const sun = new T.DirectionalLight("rgb(255,184,94)", 2.38);
  sun.position.set(6, 6, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { top: 7, left: -7, right: 7, bottom: -7, near: 0.1, far: 24 });
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.00012;
  const fill = new T.PointLight("rgb(255,193,125)", 5, 7);
  fill.position.set(-3, 3.3, 2);
  room.add(sun, fill, new T.HemisphereLight("rgb(255,227,191)", "rgb(110,66,74)", 0.39));
  const sky = new T.Scene();
  const { plane, animate } = buildBiplane();
  sky.add(plane, new T.HemisphereLight("rgb(255,221,191)", "rgb(152,117,149)", 2.1), sun.clone());
  const planeCamera = new T.PerspectiveCamera(32, 1, 0.1, 60);
  planeCamera.position.z = 14;
  const abort = new AbortController();
  const options = { signal: abort.signal, passive: true };
  const props = section.dataset;
  let frame = 0;
  let visible = false;
  let last = 0;
  let time = 0;
  let lit = 1;
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let width = 0;
  let height = 0;
  const areas: Area[] = ["story", "stack", "awards"];
  const amounts = { story: 0, stack: 0, awards: 0 };
  const desk = buildDesk(room, wake);
  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, 1960 / width));
    renderer.setSize(width, height, false);
    planeCamera.aspect = camera.aspect = width / height;
    planeCamera.updateProjectionMatrix();
    desk.layout(camera.aspect < 1);
    wake();
  }
  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }

  function render(now: number) {
    frame = 0;
    if (!visible || document.hidden || !width || !height) return;
    const dt = Math.min(0.09, (now - last) / 1000);
    last = now;
    const moving = props.moving === "true";
    const { progress, entry } = updateApproach(section, height);
    const compact = camera.aspect < 1;
    const targets = { x: moving ? tx : 0, y: moving ? ty : 0, lit: props.lit === "true" ? 1 : 0 };
    let active = false;
    function ease(value: number, goal: number) {
      if (!moving || Math.abs(value - goal) < 0.001) return goal;
      active = true;
      return damp(value, goal, 10, dt);
    }
    x = ease(x, targets.x);
    y = ease(y, targets.y);
    lit = ease(lit, targets.lit);
    for (const key of areas)
      amounts[key] = ease(amounts[key], props.open === key ? 1 : props.hover === key ? 0.33 : 0);
    const zoom = Math.max(...Object.values(amounts));
    const style = section.style;
    style.setProperty("--pan", `${x * -0.65}%`);
    style.setProperty("--tilt", `${y * -0.45}%`);
    if (progress < 0.57) {
      time += dt;
      plane.position.set(
        lerp(-0.5, 0.3, progress) + Math.sin(time) * 0.16,
        -0.3 + progress * 2.3,
        0,
      );
      plane.rotation.set(
        1.06 - progress * 1.3,
        0.17 - progress * 0.86,
        1.17 + progress * 1.73,
        "ZXY",
      );
      plane.scale.setScalar(
        Math.min(0.52, 0.48 * planeCamera.aspect) * (1 - smoothstep(progress, 0.15, 0.56)),
      );
      animate(time, 0.1);
      renderer.render(sky, planeCamera);
      active = true;
    } else {
      desk.pose(amounts, lit, entry);
      const span = compact ? 8.9 : Math.max(11.9, camera.aspect * 6.52);
      const distance = 11.2;
      const angle = (compact ? 0.59 : 0.425) + entry * 0.49 + y * 0.027;
      const focus = (amounts.awards - amounts.story) * 0.71;
      camera.position.set(x * 0.64 + focus, Math.sin(angle) * distance, Math.cos(angle) * distance);
      camera.lookAt(focus, 0, 0);
      camera.fov = T.MathUtils.radToDeg(
        2 * Math.atan((span * (1 + 0.52 * entry - 0.14 * zoom)) / (2 * distance * camera.aspect)),
      );
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[9] = (compact ? 0.41 : 0.54) + entry * 0.38;
      renderer.render(room, camera);
    }
    if (active) wake();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(canvas);
  const view = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      wake();
    },
    { rootMargin: "15% 0px" },
  );
  view.observe(section);
  const state = new MutationObserver(wake);
  state.observe(section, {
    attributes: true,
    attributeFilter: ["data-open", "data-lit", "data-hover", "data-moving"],
  });
  section.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      tx = ((event.clientX - bounds.left) / width) * 2 - 1;
      ty = ((event.clientY - bounds.top) / height) * 2 - 1;
      wake();
    },
    options,
  );
  section.addEventListener(
    "pointerleave",
    () => {
      tx = ty = 0;
      wake();
    },
    options,
  );
  window.addEventListener("scroll", wake, options);
  document.addEventListener("visibilitychange", wake, options);
  canvas.addEventListener("webglcontextlost", () => setReady(false), options);
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      setReady(true);
      wake();
    },
    options,
  );
  measure();
  setReady(true);
  return () => {
    abort.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    state.disconnect();
    for (const scene of [sky, room])
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
          if (obj instanceof T.InstancedMesh) obj.dispose();
        }
        if (obj instanceof T.DirectionalLight) obj.shadow.dispose();
      });
    skyLight.dispose();
    renderer.dispose();
  };
}
