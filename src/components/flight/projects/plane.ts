import * as T from "three";
import { buildBiplane } from "../biplane";

// Only draw while the reader is moving through the chapters.
export function mountPlane(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.z = 14;
  const { plane, animate } = buildBiplane();
  const sun = new T.DirectionalLight("rgb(255,236,200)", 2.9);
  sun.position.set(-5, 8, 5);
  const rim = new T.DirectionalLight("rgb(255,240,206)", 2.1);
  rim.position.set(4, 4, -5);
  scene.add(plane, sun, rim, new T.HemisphereLight("rgb(255,246,238)", "rgb(144,172,229)", 1.95));
  let previous = -1;
  return {
    draw(amount: number) {
      if (amount === previous || canvas.offsetWidth === 0) return;
      previous = amount;
      const phase = amount * 2 * Math.PI;
      const bank = 0.28 * Math.sin(phase * 2);
      plane.rotation.set(0.25 + bank, 0.75 + phase, -0.12 + bank * 0.45, "ZXY");
      animate(phase, bank);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((object) => {
        if (object instanceof T.Mesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
