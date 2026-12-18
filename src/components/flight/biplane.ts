import * as T from "three";

type Point = [number, number, number];
const pi = Math.PI;

// The nose points along -X. All moving parts have a local pivot.
export function buildBiplane() {
  const plane = new T.Group();
  const paint = (color: string, roughness = 0.35, metalness = 0.04) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const enamel = paint("rgb(233,42,26)", 0.24);
  const trim = paint("rgb(255,239,195)");
  const brass = paint("rgb(255,197,46)", 0.26, 0.35);
  const steel = paint("rgb(67,66,75)", 0.35, 0.48);
  const black = paint("rgb(38,30,37)", 0.69);
  const leather = paint("rgb(109,48,24)", 0.7);
  const chrome = paint("rgb(196,202,214)", 0.2, 0.55);
  const glass = paint("rgb(17,68,94)", 0.14);
  const ball = new T.SphereGeometry(1, 32, 20);

  function add(geometry: T.BufferGeometry, material: T.Material, at: Point, parent = plane) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function ellipsoid(at: Point, radii: Point, mat: T.Material, parent = plane) {
    const mesh = add(ball, mat, at, parent);
    mesh.scale.set(...radii);
    return mesh;
  }
  function strut(start: Point, end: Point, r: number, mat: T.Material) {
    const a = new T.Vector3(...start);
    const b = new T.Vector3(...end);
    const bar = add(new T.CylinderGeometry(r, r, a.distanceTo(b), 12), mat, start);
    bar.position.lerp(b, 0.5);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  }
  function ring(at: Point, r: number, tube: number, mat: T.Material) {
    return add(new T.TorusGeometry(r, tube, 12, 48), mat, at);
  }
  // Turn a radius profile around the longitudinal axis.
  function hull(profile: number[][], mat: T.Material) {
    const path = profile.map(([x, r]) => new T.Vector2(r, x));
    const mesh = add(new T.LatheGeometry(path, 64), mat, [0, 0, 0]);
    mesh.rotation.z = -pi / 2;
    return mesh;
  }
  hull(
    [
      [-1.53, 0.61],
      [-1.22, 0.69],
      [-0.72, 0.71],
      [-0.2, 0.69],
      [0.35, 0.62],
      [1, 0.47],
      [1.75, 0.31],
      [2.45, 0.19],
      [2.9, 0.14],
      [3.02, 0.09],
      [3.06, 0],
    ],
    enamel,
  );
  hull(
    [
      [-1.93, 0],
      [-1.93, 0.64],
    ],
    black,
  );
  hull(
    [
      [-1.94, 0.56],
      [-1.96, 0.63],
      [-1.93, 0.7],
      [-1.86, 0.75],
      [-1.76, 0.76],
      [-1.42, 0.76],
      [-1.38, 0.685],
    ],
    enamel,
  );
  hull(
    [
      [-1.48, 0.768],
      [-1.36, 0.768],
      [-1.33, 0.695],
    ],
    trim,
  );
  hull(
    [
      [-1.34, 0.696],
      [-1.28, 0.7],
    ],
    brass,
  );
  ring([-1.935, 0, 0], 0.59, 0.035, chrome).rotation.y = pi / 2;
  for (let i = 0; i < 14; i++) {
    const a = (2 * pi * i) / 14;
    const y = Math.sin(a);
    const z = Math.cos(a);
    strut([-1.94, y * 0.2, z * 0.2], [-1.94, y * 0.53, z * 0.53], 0.07, steel);
    ellipsoid([-1.964, y * 0.68, z * 0.68], [0.022, 0.022, 0.022], brass);
  }
  // Wings with rounded tips, fabric ribs, painted bands and aileron seams.
  function wing(x: number, y: number, span: number, chord: number, thickness: number) {
    const verts: number[] = [];
    const indices: number[] = [];
    const colors: number[] = [];
    const bands = 180;
    const steps = 40;
    for (let i = 0; i <= bands; i++) {
      const s = (i - bands / 2) / (bands / 2);
      const f = Math.abs(s);
      const edge = Math.sqrt(1 - f ** 18);
      const color = (f >= 0.73 && f < 0.77) || (f >= 0.8 && f < 0.88) ? trim.color : enamel.color;
      for (let j = 0; j <= steps; j++) {
        const a = (j * 2 * pi) / steps;
        const u = Math.cos(a);
        const rib = 0.987 + 0.013 * Math.cos(s * 24 * pi);
        verts.push(
          x + chord * (u * edge + 0.075 * f * f),
          y + edge * thickness * (Math.sin(a) * (1 - 0.4 * u) * rib - 0.21 * u) + 0.045 * f * f,
          s * span,
        );
        const shade = f > 0.44 && j === 5 ? 0.67 : rib;
        colors.push(color.r * shade, color.g * shade, color.b * shade);
        if (i < bands && j < steps) {
          const n = i * (steps + 1) + j;
          const m = n + steps + 1;
          indices.push(n, n + 1, m, m, n + 1, m + 1);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 }), [0, 0, 0]);
  }
  wing(-0.5, -0.39, 3.44, 0.69, 0.106);
  wing(-0.78, 1.02, 3.85, 0.72, 0.105);
  wing(2.48, 0.045, 1.21, 0.5, 0.061);
  ellipsoid([2.55, 0.365, 0], [0.46, 0.67, 0.084], enamel).rotation.z = 0.38;

  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = (i * pi) / 5;
    const r = i % 2 === 0 ? 0.25 : 0.108;
    const x = r * Math.sin(angle);
    const y = r * Math.cos(angle);
    if (!i) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  star.closePath();
  const emblem = new T.ShapeGeometry(star);
  for (const side of [-1, 1]) {
    add(emblem, new T.MeshBasicMaterial({ color: "rgb(255,216,74)" }), [
      2.58,
      0.57,
      0.086 * side,
    ]).rotation.y = side === 1 ? 0 : pi;
    const z = side * 2.46;
    for (const dx of [-0.4, 0.4]) {
      strut([-0.5 + dx, -0.33, z], [-0.78 + dx, 1, z * 1.04], 0.038, steel);
      strut([-0.39 + dx, 0.39, side * 0.45], [-0.72 + dx, 1, side * 0.83], 0.034, steel);
      strut([-0.44 + dx, -0.36, z], [-0.74 - dx, 1, z * 1.04], 0.009, chrome);
      strut([-0.46 + dx, -0.37, side * 0.55], [-0.74 + dx, 1, z * 1.04], 0.009, chrome);
      strut([-0.55 + dx * 1.57, -0.44, side * 0.38], [-1, -1.19, side * 0.82], 0.05, steel);
    }
    ring([-1, -1.19, side * 0.82], 0.243, 0.104, black);
    ellipsoid([-1, -1.19, side * 0.82], [0.216, 0.216, 0.106], trim);
    ellipsoid([-1, -1.19, side * 0.91], [0.145, 0.145, 0.071], enamel);
    ellipsoid([-1, -1.19, side * 0.965], [0.064, 0.064, 0.044], brass);
    for (let i = 0; i < 4; i++) {
      ellipsoid([-0.99 + i * 0.16, 0.08, side * 0.694], [0.043, 0.13, 0.026], black).rotation.z =
        -0.16;
    }
  }
  strut([-1, -1.19, -0.83], [-1, -1.19, 0.83], 0.06, steel);
  strut([2.44, -0.13, 0], [2.67, -0.32, 0], 0.037, steel);
  ring([2.67, -0.33, 0], 0.104, 0.048, black);

  const rotor = new T.Group();
  plane.add(rotor);
  rotor.position.x = -2.12;
  for (const side of [-1, 1]) {
    ellipsoid([0, 0.79 * side, 0], [0.059, 0.78, 0.122], rotorMaterial(0.69), rotor).rotation.y =
      0.38;
    ellipsoid([0, 1.43 * side, 0], [0.053, 0.117, 0.089], rotorMaterial(0.85, true), rotor);
  }
  function rotorMaterial(opacity: number, tip = false) {
    return new T.MeshBasicMaterial({
      color: tip ? trim.color : black.color,
      transparent: true,
      opacity,
      depthWrite: false,
    });
  }
  const disc = add(
    new T.CircleGeometry(1.55, 64),
    new T.MeshBasicMaterial({
      color: "white",
      transparent: true,
      opacity: 0.095,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    [-2.1, 0, 0],
  );
  disc.rotation.y = pi / 2;
  disc.castShadow = false;
  for (let i = 0; i < 6; i++) {
    const arc = add(
      new T.RingGeometry(1.52 - i * 0.035, 1.534 - i * 0.035, 48, 1, i * 1.4, 1.55),
      rotorMaterial(0.36, true),
      [0, 0, 0],
      rotor,
    );
    arc.rotation.y = pi / 2;
    arc.castShadow = false;
  }
  ellipsoid([-2.14, 0, 0], [0.349, 0.32, 0.32], enamel);
  ring([-2.18, 0, 0], 0.31, 0.025, trim).rotation.y = pi / 2;
  ellipsoid([-2.47, 0, 0], [0.055, 0.07, 0.07], brass);

  // Open cockpit, leather rim and a little feline aviator.
  ellipsoid([0.61, 0.54, 0], [0.63, 0.145, 0.4], leather).rotation.z = -0.17;
  ellipsoid([0.6, 0.57, 0], [0.574, 0.14, 0.36], black).rotation.z = -0.17;
  const pilot = new T.Group();
  pilot.position.set(0.65, 0.64, 0);
  plane.add(pilot);
  ellipsoid([0, 0.22, 0], [0.345, 0.344, 0.353], trim, pilot);
  ellipsoid([0.056, 0.31, 0], [0.343, 0.31, 0.367], leather, pilot);
  for (const side of [-1, 1]) {
    const ear = add(new T.ConeGeometry(0.126, 0.259, 16), trim, [0.023, 0.593, side * 0.21], pilot);
    ear.rotation.x = 0.33 * side;
    ellipsoid([-0.23, 0.302, 0.17 * side], [0.122, 0.153, 0.163], brass, pilot);
    ellipsoid([-0.253, 0.307, 0.181 * side], [0.116, 0.125, 0.138], glass, pilot);
    ellipsoid([-0.332, 0.36, 0.224 * side], [0.026, 0.02, 0.036], trim, pilot);
    ellipsoid([0.02, 0.224, 0.34 * side], [0.111, 0.123, 0.056], steel, pilot);
  }
  ellipsoid([-0.344, 0.148, 0], [0.036, 0.029, 0.04], black, pilot);
  ellipsoid([0.025, 0.009, 0], [0.38, 0.102, 0.377], brass, pilot);
  const scarf = Array.from({ length: 18 }, (_, i) =>
    ellipsoid([0.88 + i * 0.072, 0.656, 0], [0.102, 0.041, 0.097], brass),
  );
  function animate(t: number, bank: number) {
    rotor.rotation.x = t * 37 + 0.3;
    pilot.rotation.y = 0.32 + Math.sin(t * 0.8) * 0.11;
    pilot.rotation.x = bank * 0.35;
    scarf.forEach((piece, i) => {
      piece.position.y = 0.663 + i * 0.006 + (Math.sin(i * 0.52 - t * 10) * 0.07 * i) / 18;
      piece.position.z = 0.1 + Math.sin(i * 0.4 - t * 7) * 0.038;
    });
  }
  return { plane, animate };
}
