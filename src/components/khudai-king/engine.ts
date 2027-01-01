import * as THREE from "three";
import { PUDDLES } from "@/lib/khudai-king/data";
import type { Breakable, Digger, Match, Treasure } from "@/lib/khudai-king/sim";

type Debris = { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number };

const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });

function box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(color));
  mesh.position.set(x, y, z);
  return mesh;
}

function makeDigger(color: string): THREE.Group {
  const group = new THREE.Group();
  const body = box(1.7, 0.62, 2.3, color, 0, 0.85, 0);
  const cabin = box(1.15, 0.85, 1.05, "#f7f3ea", 0, 1.55, -0.2);
  const roof = box(1.35, 0.12, 1.25, color, 0, 2.05, -0.2);
  const seat = box(0.45, 0.35, 0.4, "#3d4c63", 0, 1.35, -0.15);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), lambert("#f0c7a0"));
  head.position.set(0, 1.85, -0.05);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), lambert("#2a2118"));
  hair.position.set(0, 2.02, -0.08);
  hair.scale.set(1, 0.7, 1);
  const arm = new THREE.Group();
  arm.name = "arm";
  arm.position.set(0, 0.95, 1.15);
  const boom = box(0.22, 0.22, 1.3, "#d9a21a", 0, 0.15, 0.55);
  const bucket = box(1.55, 0.42, 0.7, color, 0, -0.05, 1.25);
  bucket.name = "bucket";
  arm.add(boom, bucket);
  const hoe = new THREE.Group();
  hoe.name = "hoe";
  hoe.position.set(0, 1.15, -1.15);
  hoe.add(box(0.18, 0.18, 1.1, "#c4922a", 0, 0.2, -0.4));
  hoe.add(box(0.7, 0.28, 0.45, color, 0, -0.15, -0.95));
  const flagPole = box(0.06, 1.1, 0.06, "#f4efe4", 0.45, 2.5, -0.55);
  const flag = box(0.55, 0.32, 0.04, color, 0.75, 2.85, -0.55);
  group.add(body, cabin, roof, seat, head, hair, arm, hoe, flagPole, flag);
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.38, 8);
  const wheelMat = lambert("#2b2b2b");
  const hubMat = lambert("#f0b429");
  for (const [x, z] of [
    [-0.95, 0.75],
    [0.95, 0.75],
    [-0.95, -0.75],
    [0.95, -0.75],
  ] as const) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.42, z);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.4, 6), hubMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(wheel.position);
    group.add(wheel, hub);
  }
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 10),
    new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.18 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);
  return group;
}

function makeBuffalo(): THREE.Group {
  const group = new THREE.Group();
  group.add(box(1.5, 0.85, 2.3, "#2c2a28", 0, 1.05, 0));
  group.add(box(0.7, 0.55, 0.7, "#2c2a28", 0, 1.25, 1.25));
  const hornL = box(0.12, 0.12, 0.7, "#efe6d2", -0.38, 1.55, 1.35);
  const hornR = box(0.12, 0.12, 0.7, "#efe6d2", 0.38, 1.55, 1.35);
  hornL.rotation.z = 0.6;
  hornR.rotation.z = -0.6;
  group.add(hornL, hornR);
  for (const [x, z] of [
    [-0.45, 0.7],
    [0.45, 0.7],
    [-0.45, -0.7],
    [0.45, -0.7],
  ] as const) {
    group.add(box(0.22, 0.7, 0.22, "#1d1b19", x, 0.35, z));
  }
  return group;
}

function makeTree(): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 3.2, 6), lambert("#7a4a28"));
  trunk.position.y = 1.6;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 0), lambert("#2f8a3a"));
  crown.position.y = 4.1;
  const crown2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 0), lambert("#3ea34a"));
  crown2.position.set(1.1, 3.6, 0.4);
  group.add(trunk, crown, crown2);
  return group;
}

function makeTapri(): THREE.Group {
  const group = new THREE.Group();
  group.add(box(4.2, 2.2, 3.2, "#d7b07a", 0, 1.1, 0));
  const roof = box(4.8, 0.25, 3.8, "#b5522a", 0, 2.35, 0);
  group.add(roof);
  group.add(box(1.2, 0.8, 0.2, "#6b3a22", 0, 0.7, 1.65));
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.4, 6), lambert("#c0c4c8"));
  kettle.position.set(1.2, 1.5, 1.2);
  group.add(kettle);
  return group;
}

function makeBreakable(item: Breakable): THREE.Object3D {
  if (item.kind === "wall") {
    const wall = new THREE.Group();
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        wall.add(box(0.7, 0.42, 0.38, row % 2 ? "#b85a3a" : "#c46a45", -0.75 + col * 0.75, 0.25 + row * 0.44, 0));
      }
    }
    return wall;
  }
  if (item.kind === "tank") {
    const tank = new THREE.Group();
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.4, 8), lambert("#4d5966"));
    drum.position.y = 2.4;
    tank.add(drum);
    tank.add(box(0.25, 1.4, 0.25, "#6b7280", -0.8, 0.7, -0.8));
    tank.add(box(0.25, 1.4, 0.25, "#6b7280", 0.8, 0.7, 0.8));
    return tank;
  }
  if (item.kind === "car") {
    const car = new THREE.Group();
    car.add(box(2.4, 0.6, 1.2, "#8a5a32", 0, 0.55, 0));
    car.add(box(1.2, 0.5, 1.1, "#6d4528", -0.2, 1.05, 0));
    return car;
  }
  const matka = new THREE.Mesh(new THREE.SphereGeometry(0.55, 7, 6), lambert("#c46a3a"));
  matka.scale.y = 1.15;
  matka.position.y = 0.6;
  return matka;
}

function treasureMesh(treasure: Treasure): THREE.Object3D {
  if (treasure.kind === "coins") {
    const group = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 8), lambert("#f5c542"));
      coin.position.set((i % 2) * 0.3, 0.1 + i * 0.08, Math.floor(i / 2) * 0.3);
      group.add(coin);
    }
    return group;
  }
  if (treasure.kind === "sandook") return box(0.9, 0.55, 0.6, "#8a5a28", 0, 0.3, 0);
  if (treasure.kind === "chappal") {
    const slipper = box(0.7, 0.12, 0.32, "#9b5cff", 0, 0.12, 0);
    return slipper;
  }
  if (treasure.kind === "tv") {
    const tv = new THREE.Group();
    tv.add(box(0.8, 0.6, 0.35, "#4b5563", 0, 0.35, 0));
    tv.add(box(0.55, 0.38, 0.05, "#9ad0ff", 0, 0.38, 0.18));
    return tv;
  }
  return box(0.55, 0.08, 0.4, "#f4c2d0", 0, 0.1, 0);
}

export class KhudaiEngine {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(58, 1, 0.1, 160);
  private diggers = new Map<string, THREE.Group>();
  private mounds = new Map<string, THREE.Object3D>();
  private loot = new Map<string, THREE.Object3D>();
  private breaks = new Map<string, THREE.Object3D>();
  private powers = new Map<string, THREE.Object3D>();
  private buffalo = makeBuffalo();
  private wanderers: THREE.Group[] = [];
  private debris: Debris[] = [];
  private crowd: THREE.Group[] = [];
  private cheer = 0;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 900;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance", alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene.background = new THREE.Color("#7ec8f5");
    this.scene.fog = new THREE.Fog("#b7ddf5", 48, 110);
    this.scene.add(new THREE.HemisphereLight("#fff6df", "#6b8f4e", 1.15));
    const sun = new THREE.DirectionalLight("#fff1c9", 1.05);
    sun.position.set(18, 28, 10);
    this.scene.add(sun);
    this.buildWorld();
  }

  resize(width: number, height: number) {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  sync(match: Match, dt: number) {
    if (this.disposed) return;
    for (const digger of match.diggers) this.syncDigger(digger);
    for (const spot of match.spots) {
      const mound = this.mounds.get(spot.id);
      if (!mound) continue;
      mound.visible = spot.dug < 1;
      mound.scale.setScalar(1 - spot.dug * 0.45);
      const sparkle = mound.getObjectByName("sparkle");
      if (sparkle) {
        sparkle.position.y = 0.7 + Math.sin(match.time * 4 + spot.x) * 0.12;
        sparkle.rotation.y += dt * 2;
      }
    }
    for (const treasure of match.treasures) {
      let mesh = this.loot.get(treasure.id);
      if (!mesh) {
        mesh = treasureMesh(treasure);
        this.loot.set(treasure.id, mesh);
        this.scene.add(mesh);
      }
      const holder = treasure.holder ? match.diggers.find((item) => item.id === treasure.holder) : null;
      mesh.visible = !treasure.buried;
      if (holder) {
        mesh.position.set(holder.x + Math.sin(holder.yaw) * 1.7, 1.15, holder.z + Math.cos(holder.yaw) * 1.7);
      } else {
        mesh.position.set(treasure.x, 0.05, treasure.z);
      }
      mesh.rotation.y += dt;
    }
    for (const item of match.breakables) {
      const mesh = this.breaks.get(item.id);
      if (!mesh) continue;
      if (item.hp <= 0 && mesh.visible) {
        mesh.visible = false;
        this.burst(item.x, item.z, item.kind === "tank" ? "#6b7280" : "#b85a3a");
      }
    }
    for (const drop of match.powers) {
      const mesh = this.powers.get(drop.id);
      if (!mesh) continue;
      mesh.visible = drop.live;
      mesh.position.y = 0.8 + Math.sin(match.time * 3) * 0.15;
      mesh.rotation.y += dt * 1.5;
    }
    this.buffalo.position.set(match.buffalo.x, 0, match.buffalo.z);
    match.wanderers.forEach((walker, index) => {
      const mesh = this.wanderers[index];
      if (!mesh) return;
      mesh.position.set(walker.x, 0, walker.z);
      mesh.rotation.y = walker.yaw;
    });
    if (match.cheerUntil > match.time) this.cheer = 1;
    this.cheer = Math.max(0, this.cheer - dt);
    for (const person of this.crowd) {
      person.position.y = this.cheer > 0 ? Math.abs(Math.sin(match.time * 10)) * 0.35 : 0;
    }
    this.stepDebris(dt);
    const player = match.diggers[0];
    if (player) this.follow(player, dt);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.renderer.dispose();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((item) => item.dispose());
      else if (material) material.dispose();
    });
  }

  private syncDigger(digger: Digger) {
    let group = this.diggers.get(digger.id);
    if (!group) {
      group = makeDigger(digger.color);
      this.diggers.set(digger.id, group);
      this.scene.add(group);
    }
    group.position.set(digger.x, 0, digger.z);
    group.rotation.y = digger.yaw;
    const arm = group.getObjectByName("arm");
    if (arm) arm.rotation.x = digger.digPulse > 0 ? 0.7 : 0.15;
    group.rotation.z = digger.blockedUntil > 0 ? Math.sin(digger.x * 3) * 0.04 : 0;
  }

  private follow(player: Digger, dt: number) {
    const back = 11;
    const target = new THREE.Vector3(player.x - Math.sin(player.yaw) * back, 7.2, player.z - Math.cos(player.yaw) * back);
    this.camera.position.lerp(target, 1 - Math.pow(0.0008, dt));
    this.camera.lookAt(player.x + Math.sin(player.yaw) * 4, 1.1, player.z + Math.cos(player.yaw) * 4);
  }

  private burst(x: number, z: number, color: string) {
    for (let i = 0; i < 7; i++) {
      if (this.debris.length > 28) {
        const old = this.debris.shift();
        if (old) this.scene.remove(old.mesh);
      }
      const mesh = box(0.28 + Math.random() * 0.25, 0.22, 0.28, color, x, 1.2, z);
      this.scene.add(mesh);
      this.debris.push({
        mesh,
        vx: (Math.random() - 0.5) * 6,
        vy: 3 + Math.random() * 3,
        vz: (Math.random() - 0.5) * 6,
        life: 1.1,
      });
    }
  }

  private stepDebris(dt: number) {
    for (const bit of this.debris) {
      bit.life -= dt;
      bit.vy -= 9 * dt;
      bit.mesh.position.x += bit.vx * dt;
      bit.mesh.position.y += bit.vy * dt;
      bit.mesh.position.z += bit.vz * dt;
      bit.mesh.rotation.x += dt * 4;
      bit.mesh.visible = bit.life > 0 && bit.mesh.position.y > 0;
    }
    this.debris = this.debris.filter((bit) => {
      if (bit.life > 0) return true;
      this.scene.remove(bit.mesh);
      return false;
    });
  }

  private buildWorld() {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), lambert("#d2b07a"));
    ground.rotation.x = -Math.PI / 2;
    this.scene.add(ground);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(28, 18), lambert("#62b24e"));
    field.rotation.x = -Math.PI / 2;
    field.position.set(-18, 0.02, -16);
    this.scene.add(field);
    const field2 = field.clone();
    field2.position.set(18, 0.02, -14);
    this.scene.add(field2);
    const field3 = field.clone();
    field3.position.set(-20, 0.02, 8);
    this.scene.add(field3);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 70), lambert("#b08958"));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.03, 0);
    this.scene.add(road);
    const lane = road.clone();
    lane.rotation.z = Math.PI / 2;
    lane.position.set(4, 0.035, 8);
    this.scene.add(lane);

    for (const puddle of PUDDLES) {
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(puddle.r, 12), lambert("#6b5340"));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(puddle.x, 0.04, puddle.z);
      this.scene.add(mesh);
    }

    const tree = makeTree();
    tree.position.set(10, 0, -8);
    this.scene.add(tree);
    const tree2 = makeTree();
    tree2.scale.setScalar(0.7);
    tree2.position.set(-22, 0, -6);
    this.scene.add(tree2);
    const tapri = makeTapri();
    tapri.position.set(-16, 0, 10);
    this.scene.add(tapri);

    for (let i = 0; i < 5; i++) {
      const person = new THREE.Group();
      person.add(box(0.45, 0.9, 0.3, i % 2 ? "#e7f0d8" : "#f2d2a2", 0, 0.7, 0));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), lambert("#e0b089"));
      head.position.y = 1.3;
      person.add(head);
      person.position.set(-19 + i * 1.1, 0, 13.5);
      this.crowd.push(person);
      this.scene.add(person);
    }

    const temple = new THREE.Group();
    temple.add(box(6, 3, 4, "#f0d7b0", 0, 1.5, 0));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 6), lambert("#f4efe6"));
    dome.position.y = 3.6;
    temple.add(dome);
    temple.position.set(6, 0, -46);
    this.scene.add(temple);

    for (const [x, z] of [
      [-34, -8],
      [34, -16],
      [-30, 28],
      [36, 8],
    ] as const) {
      const hut = new THREE.Group();
      hut.add(box(3.2, 1.8, 2.6, "#e6c79a", 0, 0.9, 0));
      hut.add(box(3.6, 0.3, 3, "#a24b32", 0, 1.95, 0));
      hut.position.set(x, 0, z);
      this.scene.add(hut);
    }

    const hillMat = lambert("#7aa35a");
    for (const [x, z, s] of [
      [-40, -40, 8],
      [10, -50, 10],
      [42, -36, 7],
    ] as const) {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(s, s * 0.7, 5), hillMat);
      hill.position.set(x, s * 0.2, z);
      this.scene.add(hill);
    }

    // mounds and breakables are placed from match on first sync via ensureLayout
    this.scene.add(this.buffalo);
    for (let i = 0; i < 2; i++) {
      const cow = makeBuffalo();
      this.wanderers.push(cow);
      this.scene.add(cow);
    }
  }

  ensureLayout(match: Match) {
    if (this.mounds.size) return;
    for (const spot of match.spots) {
      const mound = new THREE.Group();
      const dirt = new THREE.Mesh(new THREE.SphereGeometry(0.95, 7, 5), lambert("#a56a32"));
      dirt.scale.y = 0.45;
      dirt.position.y = 0.2;
      const sparkle = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: "#ffe566" }));
      sparkle.name = "sparkle";
      sparkle.position.y = 0.75;
      mound.add(dirt, sparkle);
      mound.position.set(spot.x, 0, spot.z);
      this.mounds.set(spot.id, mound);
      this.scene.add(mound);
    }
    for (const item of match.breakables) {
      const mesh = makeBreakable(item);
      mesh.position.set(item.x, 0, item.z);
      this.breaks.set(item.id, mesh);
      this.scene.add(mesh);
    }
    for (const drop of match.powers) {
      const color = drop.kind === "turbo" ? "#f5c542" : drop.kind === "magnet" ? "#7dd3fc" : "#d6d3d1";
      const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), lambert(color));
      mesh.position.set(drop.x, 0.8, drop.z);
      this.powers.set(drop.id, mesh);
      this.scene.add(mesh);
    }
  }
}
