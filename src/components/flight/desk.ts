import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { person } from "@/resources";
import type { Area } from "./Pilot";

type Vec = [number, number, number];
const pi = Math.PI;
function paint(color: string, metalness = 0, roughness = 0.54) {
  return new T.MeshStandardMaterial({ color, metalness, roughness });
}

function texture(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function wood() {
  const mat = paint("white", 0, 0.49);
  mat.map = texture(1536, 768, (c) => {
    c.fillStyle = "rgb(119,61,32)";
    c.fillRect(0, 0, 1536, 768);
    for (let y = 0; y < 768; y++) {
      const alpha = Math.random() * 0.1;
      c.fillStyle =
        Math.random() > 0.45 ? `rgba(255,178,77,${alpha})` : `rgba(39,12,5,${2 * alpha})`;
      c.beginPath();
      for (let x = 0; x <= 1540; x += 4) {
        const grain =
          0.5 * Math.sin(x * 0.05 + y * 0.08) +
          4 * Math.cos(x * 0.006 + y * 0.1) +
          7 * Math.sin(x * 0.01 + y * 0.02);
        c.lineTo(x, y + grain);
      }
      c.lineWidth = Math.random() * 2;
      c.strokeStyle = c.fillStyle;
      c.stroke();
    }
    for (let i = 1; i < 6; i++) {
      c.fillStyle = "rgba(46,15,9,.52)";
      c.fillRect(0, i * 128, 1536, 2);
      c.fillStyle = "rgba(240,180,99,.22)";
      c.fillRect(0, i * 128 + 2, 1536, 2);
    }
  });
  mat.map.repeat.set(2, 1);
  mat.map.wrapS = T.RepeatWrapping;
  return mat;
}

function codeEditor() {
  return new T.MeshBasicMaterial({
    map: texture(1024, 616, (c) => {
      c.fillStyle = "rgb(14,26,45)";
      c.fillRect(0, 0, 1024, 616);
      c.fillStyle = "rgb(34,49,72)";
      c.fillRect(0, 0, 1024, 54);
      c.fillRect(0, 586, 1024, 30);
      ["salmon", "gold", "lightgreen"].forEach((color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(29 + 30 * i, 28, 8, 0, pi * 2);
        c.fill();
      });
      c.fillStyle = "rgb(163,188,205)";
      c.font = "24px monospace";
      c.fillText("pilot.ts   —   thinh-dinh", 342, 35);
      const lines = [
        "import { fly } from './sky';",
        "",
        "const pilot = {",
        "  name: 'Thinh Dinh',",
        "  city: 'Ho Chi Minh City',",
        "  stack: ['TypeScript', 'Python'],",
        "};",
        "",
        "await fly(pilot);",
      ];
      c.font = "bold 38px monospace";
      lines.forEach((line, i) => {
        const y = 119 + i * 53;
        c.fillStyle = "slategray";
        c.fillText(String(i + 1), 30, y);
        let x = 97;
        for (const token of line.split(/('.*?'|import|from|await|const|pilot|fly)/g)) {
          c.fillStyle = token.startsWith("'")
            ? "rgb(244,205,143)"
            : token === "pilot"
              ? "skyblue"
              : token === "fly"
                ? "aquamarine"
                : /^(import|from|await|const)$/.test(token)
                  ? "lightsalmon"
                  : "aliceblue";
          c.fillText(token, x, y);
          x += c.measureText(token).width;
        }
      });
      c.fillStyle = "turquoise";
      c.fillRect(494, 512, 4, 35);
    }),
  });
}

export function buildDesk(scene: T.Scene, wake: () => void) {
  function group(parent: T.Object3D, ...pos: Vec) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(...pos);
    return g;
  }
  function mesh(parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, pos: Vec) {
    const m = new T.Mesh(geo, mat);
    m.position.set(...pos);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(parent: T.Object3D, mat: T.Material, pos: Vec, size: Vec, r = 0.02) {
    return mesh(
      parent,
      r ? new RoundedBoxGeometry(...size, 2, r) : new T.BoxGeometry(...size),
      mat,
      pos,
    );
  }
  function surface(parent: T.Object3D, mat: T.Material, pos: Vec, w: number, h: number) {
    const m = mesh(parent, new T.PlaneGeometry(w, h), mat, pos);
    m.castShadow = false;
    return m;
  }
  function cylinder(
    parent: T.Object3D,
    mat: T.Material,
    pos: Vec,
    r1: number,
    r2: number,
    h: number,
  ) {
    return mesh(parent, new T.CylinderGeometry(r1, r2, h, 48), mat, pos);
  }
  function ring(parent: T.Object3D, mat: T.Material, pos: Vec, r: number, t: number) {
    const m = mesh(parent, new T.TorusGeometry(r, t, 10, 64), mat, pos);
    m.rotation.x = pi / 2;
    return m;
  }
  function curved(parent: T.Object3D, mat: T.Material, points: Vec[], radius: number) {
    return mesh(
      parent,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        32,
        radius,
        10,
      ),
      mat,
      [0, 0, 0],
    );
  }
  const gold = paint("rgb(244,161,41)", 0.75, 0.24);
  const brass = paint("rgb(190,119,44)", 0.71, 0.35);
  const paper = paint("rgb(255,228,179)");
  const slate = paint("rgb(22,31,41)");
  const ink = paint("rgb(10,14,22)");
  const teal = paint("rgb(18,100,98)", 0.2, 0.27);
  const wine = paint("rgb(133,35,26)");
  const silver = paint("rgb(139,149,161)", 0.39, 0.4);
  const timber = wood();
  box(scene, timber, [0, -0.21, 1.6], [22, 0.42, 9.1], 0.07);

  const ao = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (c) => {
      const gradient = c.createRadialGradient(64, 64, 4, 64, 64, 63);
      gradient.addColorStop(0, "rgba(20,4,0,.9)");
      gradient.addColorStop(0.64, "rgba(24,7,0,.52)");
      gradient.addColorStop(1, "rgba(24,7,0,0)");
      c.fillStyle = gradient;
      c.fillRect(0, 0, 128, 128);
    }),
  });
  function shadow(parent: T.Object3D, w: number, d: number) {
    surface(parent, ao, [0, 0.008, 0], w, d).rotation.x = -pi / 2;
  }

  const laptop = group(scene, 0, 0, 0);
  const computer = group(laptop, 0, 0, 0);
  shadow(laptop, 5, 3.5);
  box(computer, silver, [0, 0.07, 0], [3.55, 0.14, 2.35], 0.068);
  box(computer, slate, [0, 0.144, -0.31], [3.11, 0.017, 1.12], 0.01);
  box(computer, silver, [0, 0.15, 0.69], [1.31, 0.019, 0.75], 0.008);
  const keys = new T.InstancedMesh(new RoundedBoxGeometry(0.189, 0.04, 0.155, 1, 0.017), ink, 80);
  const transform = new T.Matrix4();
  for (let i = 0; i < 75; i++)
    keys.setMatrixAt(
      i,
      transform.makeTranslation(((i % 15) - 7) * 0.203, 0.168, -0.77 + Math.floor(i / 15) * 0.182),
    );
  keys.count = 75;
  computer.add(keys);
  box(computer, ink, [0, 0.167, 0.127], [1.42, 0.041, 0.147]);
  for (const x of [-1, 1]) box(computer, ink, [x, 0.167, 0.127], [0.5, 0.041, 0.147]);
  const lid = group(computer, 0, 0.14, -1.11);
  box(lid, silver, [0, 1.1, 0], [3.55, 2.23, 0.09], 0.044);
  box(lid, ink, [0, 1.1, 0.033], [3.5, 2.18, 0.035], 0.016);
  surface(lid, codeEditor(), [0, 1.12, 0.053], 3.33, 2);
  const blue = new T.PointLight("rgb(135,191,255)", 1.5, 3);
  blue.position.set(0, 0.95, -0.68);
  computer.add(blue);

  const book = group(scene, -2.91, 0, 1.1);
  shadow(book, 2.85, 3.1);
  const journal = group(book, 0, 0, 0);
  box(journal, wine, [0, 0.054, 0], [1.75, 0.09, 2.23], 0.04);
  box(journal, paper, [0, 0.166, 0], [1.68, 0.16, 2.13]);
  box(journal, wine, [-0.84, 0.169, 0], [0.102, 0.28, 2.17], 0.04);
  box(journal, wine, [0.51, 0.13, 1.18], [0.144, 0.018, 0.29]).rotation.y = 0.2;
  const cover = group(journal, -0.86, 0.26, 0);
  box(cover, wine, [0.86, 0.015, 0], [1.75, 0.091, 2.23], 0.04);
  const title = new T.MeshStandardMaterial({
    map: texture(512, 640, (c) => {
      c.fillStyle = "rgb(133,35,26)";
      c.fillRect(0, 0, 512, 640);
      c.strokeStyle = "rgb(253,203,125)";
      c.lineWidth = 4;
      c.strokeRect(15, 15, 482, 610);
      c.fillStyle = c.strokeStyle;
      c.textAlign = "center";
      c.font = "bold 62px Georgia";
      c.fillText("Flight Log", 256, 314);
      c.font = "italic 40px Georgia";
      c.fillText("Thinh Dinh", 256, 395);
      c.fillRect(170, 346, 172, 3);
    }),
  });
  surface(cover, title, [0.86, 0.062, 0], 1.64, 2.12).rotation.x = -pi / 2;
  for (let i = 0; i < 16; i++)
    box(journal, brass, [0, 0.25, -0.9 + 0.115 * i], [1.31, 0.002, 0.005], 0);
  const pen = group(book, -1.07, 0.073, 0.14);
  pen.rotation.set(pi / 2, 0, -0.17);
  cylinder(pen, teal, [0, 0, 0], 0.069, 0.069, 1.64);
  cylinder(pen, gold, [0, -0.91, 0], 0.069, 0.008, 0.19);
  ring(pen, gold, [0, 0.36, 0], 0.066, 0.014);

  const frame = group(scene, -3.05, 0, -1.5);
  frame.rotation.y = 0.28;
  shadow(frame, 2.4, 1.2);
  const photo = group(frame, 0, 0.12, 0);
  photo.rotation.x = -0.14;
  box(photo, timber, [0, 0.82, 0], [1.65, 1.9, 0.14], 0.05);
  box(photo, brass, [0, 0.82, 0.072], [1.53, 1.78, 0.031]);
  box(photo, paper, [0, 0.82, 0.089], [1.48, 1.73, 0.03]);
  const portrait = new T.TextureLoader().load(person.avatar, wake);
  portrait.colorSpace = T.SRGBColorSpace;
  surface(photo, new T.MeshBasicMaterial({ map: portrait }), [0, 0.899, 0.106], 1.27, 1.27);

  const trophy = group(scene, 2.92, 0, -0.23);
  shadow(trophy, 2.2, 1.8);
  const cup = group(trophy, 0, 0, 0);
  box(cup, ink, [0, 0.15, 0], [1.28, 0.29, 1.14], 0.07);
  box(cup, gold, [0, 0.16, 0.573], [0.89, 0.152, 0.018]);
  cylinder(cup, brass, [0, 0.33, 0], 0.46, 0.55, 0.11);
  cylinder(cup, gold, [0, 0.55, 0], 0.12, 0.4, 0.38);
  cylinder(cup, gold, [0, 0.76, 0], 0.19, 0.14, 0.28);
  ring(cup, brass, [0, 0.75, 0], 0.19, 0.038);
  const profile = [
    [0, 0.83],
    [0.21, 0.83],
    [0.4, 0.94],
    [0.53, 1.1],
    [0.64, 1.4],
    [0.68, 1.84],
    [0.63, 1.85],
    [0.58, 1.4],
    [0.4, 1.15],
    [0, 1],
  ];
  mesh(
    cup,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      64,
    ),
    gold,
    [0, 0, 0],
  );
  ring(cup, gold, [0, 1.85, 0], 0.68, 0.05);
  for (const s of [-1, 1])
    curved(
      cup,
      gold,
      [
        [s * 0.62, 1.68, 0],
        [s * 0.99, 1.73, 0],
        [s * 1.04, 1.52, 0],
        [s * 0.89, 1.26, 0],
        [s * 0.48, 1.07, 0],
      ],
      0.06,
    );
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * pi) / 5;
    const r = i % 2 ? 0.113 : 0.25;
    if (!i) star.moveTo(0, r);
    else star.lineTo(r * Math.sin(a), r * Math.cos(a));
  }
  mesh(
    cup,
    new T.ExtrudeGeometry(star, { depth: 0.018, bevelSize: 0.012, bevelThickness: 0.012 }),
    brass,
    [0, 1.45, 0.65],
  ).rotation.x = -0.13;

  const lamp = group(scene, 4.87, 0, -0.73);
  shadow(lamp, 2.1, 2.1);
  cylinder(lamp, teal, [0, 0.09, 0], 0.55, 0.76, 0.18);
  ring(lamp, brass, [0, 0.1, 0], 0.655, 0.023);
  curved(
    lamp,
    brass,
    [
      [0, 0.1, 0],
      [0.1, 1.5, 0],
      [0.16, 2.7, 0],
      [-0.4, 3.15, 0],
      [-0.84, 2.87, 0],
    ],
    0.059,
  );
  const shade = group(lamp, -0.91, 2.72, 0);
  shade.rotation.z = -0.43;
  cylinder(shade, brass, [0, 0.17, 0], 0.18, 0.2, 0.47);
  cylinder(shade, teal, [0, -0.175, 0], 0.28, 0.74, 0.65);
  ring(shade, gold, [0, -0.495, 0], 0.731, 0.03);
  const bulb = new T.MeshBasicMaterial({ color: "rgb(255,227,149)" });
  cylinder(shade, bulb, [0, -0.51, 0], 0.727, 0.72, 0.025);
  const light = new T.PointLight("rgb(255,169,67)", 12, 6);
  light.position.set(0, -0.69, 0);
  shade.add(light);
  const mug = group(scene, -4.86, 0, 0.29);
  shadow(mug, 1.55, 1.55);
  cylinder(mug, paper, [0, 0.455, 0], 0.49, 0.408, 0.91);
  ring(mug, brass, [0, 0.91, 0], 0.482, 0.018);
  cylinder(mug, paint("rgb(50,18,6)"), [0, 0.919, 0], 0.44, 0.44, 0.012);
  ring(mug, paper, [-0.47, 0.48, 0], 0.29, 0.082).rotation.x = 0;
  for (let i = 0; i < 3; i++) {
    const stack = group(scene, -5.3, 0.18 + i * 0.35, -1.81);
    stack.rotation.y = i * 0.21;
    const cloth = [teal, wine, slate][i];
    box(stack, paper, [0, 0, 0], [2, 0.3, 1.56]);
    for (const sign of [-1, 1]) box(stack, cloth, [0, sign * 0.158, 0], [2.05, 0.05, 1.59]);
    box(stack, cloth, [0, 0, 0.78], [2.05, 0.35, 0.085]);
    for (const x of [-0.85, 0.85]) box(stack, gold, [x, 0, 0.83], [0.029, 0.315, 0.01]);
  }

  function layout(compact: boolean) {
    laptop.scale.setScalar(compact ? 0.82 : 1);
    frame.position.set(compact ? -2.59 : -3.05, 0, compact ? -0.83 : -1.5);
    book.position.set(compact ? -2.32 : -2.91, 0, 1.1);
    book.rotation.y = 0.22;
    book.scale.setScalar(compact ? 0.76 : 1);
    trophy.position.x = compact ? 2.37 : 2.92;
    trophy.scale.setScalar(compact ? 0.79 : 1);
    trophy.rotation.y = -0.27;
    lamp.scale.setScalar(compact ? 0.74 : 1);
    lamp.position.x = compact ? 4.06 : 4.87;
  }
  function pose(amount: Record<Area, number>, lit: number, entry: number) {
    journal.position.y = amount.story * 0.21;
    cover.rotation.z = amount.story * 1.55;
    computer.position.y = amount.stack * 0.16;
    lid.rotation.x = -0.26 - 0.19 * amount.stack - 1.24 * entry;
    cup.rotation.y = amount.awards * 1.1;
    cup.position.y = amount.awards * 0.38;
    light.intensity = lit * 19;
    bulb.color.setRGB(0.18 + 0.82 * lit, 0.09 + 0.71 * lit, 0.03 + 0.32 * lit);
  }
  return { layout, pose };
}
