import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  ViewChild,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nPipe } from '../../../i18n/i18n.pipe';
import type { DrcProvince } from './drc-provinces.data';

type Three = typeof import('three');

interface Palette {
  tones: number[];
  kinshasa: number;
  highlight: number;
  edge: number;
  edgeOpacity: number;
  pin: number;
  home: number;
  arc: number;
  arcOpacity: number;
  shadow: string;
}

const LIGHT: Palette = {
  tones: [0xd3e4f2, 0xb9d4ea, 0xa2c5e2, 0x8bb6d9],
  kinshasa: 0xe2b54e,
  highlight: 0x1f9bd9,
  edge: 0xffffff,
  edgeOpacity: 0.95,
  pin: 0x1a2942,
  home: 0xce1021,
  arc: 0x146fa3,
  arcOpacity: 0.5,
  shadow: 'rgba(10, 30, 60, 0.22)',
};

const DARK: Palette = {
  tones: [0x274058, 0x2d4a66, 0x345473, 0x3b5f81],
  kinshasa: 0xd4a843,
  highlight: 0x4fc3f7,
  edge: 0x8fb0cc,
  edgeOpacity: 0.45,
  pin: 0xe4eaf0,
  home: 0xff5a6a,
  arc: 0x4fc3f7,
  arcOpacity: 0.55,
  shadow: 'rgba(0, 0, 0, 0.45)',
};

/** Centre of the country and map scale (map units per degree). */
const LON0 = 21.8;
const LAT0 = -4.1;
const SCALE = 0.5;
const COS_LAT0 = Math.cos((LAT0 * Math.PI) / 180);
const DEPTH = 0.22;
const LIFT = 0.22;

const toXY = (lon: number, lat: number): [number, number] => [
  (lon - LON0) * COS_LAT0 * SCALE,
  (lat - LAT0) * SCALE,
];

interface Tip {
  x: number;
  y: number;
  name: string;
  capital: string;
  home: boolean;
}

/**
 * A 3D map of the DRC's 26 provinces: each one rises into place when the map comes into view,
 * then lines run from Kinshasa (seat of the Conseil d'État) to every provincial capital,
 * illustrating article 60 (an administrative court of appeal in each province and in Kinshasa).
 * Hover or tap a province to see its name and capital. `focus` (a province code) highlights one
 * from the page's list. Three.js and the outlines load only when the map nears the screen;
 * the loop stops when nothing moves. With reduced motion everything appears at once.
 * Skipped on devices without WebGL, with data saving on, or with very little memory: the page's
 * list of provinces stands on its own.
 */
@Component({
  selector: 'app-courts-map',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.off]': 'unsupported()' },
  template: `
    <div class="map" [class.ready]="ready()">
      <canvas #canvas aria-hidden="true"></canvas>
      @if (tip(); as t) {
        <div class="map-tip" [style.left.px]="t.x" [style.top.px]="t.y" aria-hidden="true">
          <strong>{{ t.name }}</strong>
          <span>{{ (t.home ? 'courtsMap.tipHome' : 'courtsMap.tipCapital') | i18n: { city: t.capital } }}</span>
          <span class="map-tip-court">{{ 'courtsMap.tipCourt' | i18n }}</span>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      :host(.off) {
        display: none;
      }
      .map {
        position: relative;
        width: 100%;
        max-width: 620px;
        aspect-ratio: 1 / 1;
        margin: 0 auto;
        opacity: 0;
        transition: opacity 0.6s ease;
      }
      .map.ready {
        opacity: 1;
      }
      canvas {
        display: block;
        width: 100%;
        height: 100%;
        touch-action: pan-y;
      }
      .map-tip {
        position: absolute;
        transform: translate(-50%, calc(-100% - 14px));
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 160px;
        max-width: 240px;
        padding: 8px 12px;
        border-radius: var(--radius-sm);
        background: #1a2942;
        color: #fff;
        font-size: 0.8rem;
        line-height: 1.35;
        text-align: center;
        pointer-events: none;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
      }
      .map-tip strong {
        font-size: 0.9rem;
      }
      .map-tip-court {
        opacity: 0.8;
        font-size: 0.75rem;
      }
      :host-context([data-theme='dark']) .map-tip {
        background: #f0f6fc;
        color: #0b1a2a;
      }
      @media (prefers-reduced-motion: reduce) {
        .map {
          transition: none;
        }
      }
    `,
  ],
  imports: [I18nPipe],
})
export class CourtsMapComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  /** Code of a province to highlight (driven by the page's list), or null. */
  readonly focus = input<string | null>(null);

  protected readonly ready = signal(false);
  protected readonly unsupported = signal(false);
  protected readonly tip = signal<Tip | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private cleanup: Array<() => void> = [];
  private destroyed = false;
  private setFocus?: (code: string | null) => void;

  constructor() {
    effect(() => {
      const code = this.focus();
      this.setFocus?.(code);
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.cleanup.forEach((fn) => fn());
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    if (this.shouldSkip()) {
      this.unsupported.set(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void this.start();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(this.host.nativeElement);
    this.cleanup.push(() => io.disconnect());
  }

  private shouldSkip(): boolean {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    if (nav.connection?.saveData) return true;
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 2) return true;
    const test = document.createElement('canvas');
    return !(test.getContext('webgl2') || test.getContext('webgl'));
  }

  private async start(): Promise<void> {
    let THREE: Three;
    let provinces: DrcProvince[];
    try {
      const [three, data] = await Promise.all([import('three'), import('./drc-provinces.data')]);
      THREE = three;
      provinces = data.DRC_PROVINCES;
    } catch {
      this.unsupported.set(true);
      return;
    }
    if (this.destroyed) return;
    this.zone.runOutsideAngular(() => {
      try {
        this.build(THREE, provinces);
        this.zone.run(() => this.ready.set(true));
      } catch {
        this.zone.run(() => this.unsupported.set(true));
      }
    });
  }

  private build(THREE: Three, provinces: DrcProvince[]): void {
    const canvas = this.canvasRef.nativeElement;
    const box = canvas.parentElement as HTMLElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const palette = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? DARK : LIGHT);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, -10.6, 15.0);
    camera.lookAt(0, -0.25, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x50627a, 1.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(-4, -3, 9);
    scene.add(key);

    // Everything sits in one group that tilts slightly with the pointer
    const world = new THREE.Group();
    scene.add(world);

    // Soft shadow under the country
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 128;
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const paintShadow = (color: string) => {
      const ctx = shadowCanvas.getContext('2d')!;
      ctx.clearRect(0, 0, 128, 128);
      const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      shadowTex.needsUpdate = true;
    };
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), shadowMat);
    shadow.position.set(0.25, -0.35, -0.01);
    world.add(shadow);

    const edgeMat = new THREE.LineBasicMaterial({ transparent: true });
    const pinMat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 });
    const homeMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.15 });
    const pinStem = new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8);
    pinStem.rotateX(Math.PI / 2);
    pinStem.translate(0, 0, 0.16);
    const pinHead = new THREE.SphereGeometry(0.065, 16, 12);
    pinHead.translate(0, 0, 0.34);
    const homeHead = new THREE.SphereGeometry(0.1, 20, 14);
    homeHead.translate(0, 0, 0.4);

    const homeProvince = provinces.find((p) => p.code === 'CD-KN')!;
    const [hx, hy] = toXY(homeProvince.lon, homeProvince.lat);

    interface Item {
      p: DrcProvince;
      group: InstanceType<Three['Group']>;
      mesh: InstanceType<Three['Mesh']>;
      mat: InstanceType<Three['MeshStandardMaterial']>;
      cap: InstanceType<Three['Vector3']>;
      delay: number;
      lift: number;
    }
    const items: Item[] = [];
    for (const p of provinces) {
      const group = new THREE.Group();
      const geos: InstanceType<Three['ExtrudeGeometry']>[] = [];
      for (const ring of p.rings) {
        const pts: InstanceType<Three['Vector2']>[] = [];
        for (let i = 0; i < ring.length; i += 2) pts.push(new THREE.Vector2(...toXY(ring[i], ring[i + 1])));
        geos.push(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: DEPTH, bevelEnabled: false }));
        const edge = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(pts.map((v) => new THREE.Vector3(v.x, v.y, DEPTH + 0.002))),
          edgeMat,
        );
        group.add(edge);
      }
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
      const mesh = new THREE.Mesh(geos[0], mat);
      group.add(mesh);
      for (const extra of geos.slice(1)) group.add(new THREE.Mesh(extra, mat));
      // Every piece of the province (islands included) answers to its code when picked
      group.children.forEach((c) => {
        if ((c as InstanceType<Three['Mesh']>).material === mat) c.userData['code'] = p.code;
      });
      const [cx, cy] = toXY(p.lon, p.lat);
      const home = p.code === 'CD-KN';
      const stem = new THREE.Mesh(pinStem, home ? homeMat : pinMat);
      const head = new THREE.Mesh(home ? homeHead : pinHead, home ? homeMat : pinMat);
      stem.position.set(cx, cy, DEPTH);
      head.position.set(cx, cy, DEPTH);
      group.add(stem, head);
      // Provinces rise one after another, spreading out from Kinshasa
      const delay = Math.hypot(cx - hx, cy - hy) * 70;
      group.scale.z = reduceMotion.matches ? 1 : 0.001;
      world.add(group);
      items.push({ p, group, mesh, mat, cap: new THREE.Vector3(cx, cy, DEPTH + 0.36), delay, lift: 0 });
    }
    const meshes = items.flatMap((it) => it.group.children.filter((c) => c.userData['code'] !== undefined));

    // Lines from Kinshasa to every provincial capital
    const ARC_POINTS = 40;
    const arcMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const arcs: InstanceType<Three['Line']>[] = [];
    const arcByCode = new Map<string, InstanceType<Three['Line']>>();
    for (const it of items) {
      if (it.p.code === 'CD-KN') continue;
      const start = new THREE.Vector3(hx, hy, DEPTH + 0.4);
      const end = it.cap.clone();
      const dist = start.distanceTo(end);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.z += 0.5 + dist * 0.16;
      const geo = new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(ARC_POINTS));
      geo.setDrawRange(0, reduceMotion.matches ? ARC_POINTS + 1 : 0);
      const line = new THREE.Line(geo, arcMat);
      arcs.push(line);
      arcByCode.set(it.p.code, line);
      world.add(line);
    }
    // The highlighted province's line, drawn stronger on top
    const focusArcMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const focusArc = new THREE.Line(new THREE.BufferGeometry(), focusArcMat);
    focusArc.visible = false;
    world.add(focusArc);

    let hovered: string | null = null;
    let focused: string | null = null;
    const active = () => hovered ?? focused;

    const applyTheme = () => {
      const pal = palette();
      const act = active();
      for (const it of items) {
        const base = it.p.code === 'CD-KN' ? pal.kinshasa : pal.tones[it.p.tone % pal.tones.length];
        it.mat.color.setHex(it.p.code === act ? pal.highlight : base);
      }
      edgeMat.color.setHex(pal.edge);
      edgeMat.opacity = pal.edgeOpacity;
      pinMat.color.setHex(pal.pin);
      homeMat.color.setHex(pal.home);
      arcMat.color.setHex(pal.arc);
      arcMat.opacity = act ? pal.arcOpacity * 0.35 : pal.arcOpacity;
      focusArcMat.color.setHex(pal.arc);
      focusArcMat.opacity = 1;
      paintShadow(pal.shadow);
      needsRender = true;
    };

    const setActive = () => {
      const act = active();
      const line = act ? arcByCode.get(act) : undefined;
      if (line) {
        focusArc.geometry.dispose();
        focusArc.geometry = line.geometry.clone();
        focusArc.geometry.setDrawRange(0, ARC_POINTS + 1);
      }
      focusArc.visible = !!line;
      applyTheme();
      loop();
    };

    // Size: square, follows the box width
    const resize = () => {
      const w = box.clientWidth || 1;
      renderer.setSize(w, w, false);
      needsRender = true;
      loop();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);

    // Pointer: gentle tilt, hover or tap a province
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let tiltX = 0;
    let tiltY = 0;
    const pickAt = (e: PointerEvent): string | null => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      return (hit?.object.userData['code'] as string | undefined) ?? null;
    };
    const onMove = (e: PointerEvent) => {
      if (!reduceMotion.matches) {
        const r = canvas.getBoundingClientRect();
        tiltX = ((e.clientY - r.top) / r.height - 0.5) * 0.12;
        tiltY = ((e.clientX - r.left) / r.width - 0.5) * 0.14;
      }
      if (e.pointerType === 'mouse') {
        const code = pickAt(e);
        canvas.style.cursor = code ? 'pointer' : 'default';
        if (code !== hovered) {
          hovered = code;
          setActive();
        }
      }
      loop();
    };
    const onLeave = () => {
      tiltX = tiltY = 0;
      if (hovered) {
        hovered = null;
        setActive();
      }
      loop();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      const code = pickAt(e);
      hovered = code === hovered ? null : code;
      setActive();
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerup', onUp);

    // Start rising when the map is well in view
    let introStart = reduceMotion.matches ? 0 : -1;
    let visible = false;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && introStart < 0) introStart = performance.now();
        if (visible) loop();
      },
      { threshold: 0.35 },
    );
    io.observe(box);
    const onVisibility = () => {
      if (!document.hidden) loop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const RISE_MS = 520;
    const maxDelay = Math.max(...items.map((it) => it.delay));
    const ARC_START = maxDelay + RISE_MS * 0.6;
    const ARC_MS = 900;
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    let frame = 0;
    let running = false;
    let needsRender = true;
    let last = performance.now();
    let shownTip = '';

    const tick = (now: number) => {
      running = false;
      if (document.hidden) return;
      const dt = Math.min(now - last, 64);
      last = now;
      const still = reduceMotion.matches;
      let busy = false;

      // Intro: provinces rise, then the lines draw out
      if (introStart >= 0) {
        const t = still ? Infinity : now - introStart;
        for (const it of items) {
          const k = Math.min(Math.max((t - it.delay) / RISE_MS, 0), 1);
          const s = Math.max(easeOut(k), 0.001);
          if (it.group.scale.z !== s) {
            it.group.scale.z = s;
            needsRender = true;
          }
          if (k < 1) busy = true;
        }
        const a = Math.min(Math.max((t - ARC_START) / ARC_MS, 0), 1);
        const count = Math.ceil(easeOut(a) * (ARC_POINTS + 1));
        for (const line of arcs) {
          if (line.geometry.drawRange.count !== count) {
            line.geometry.setDrawRange(0, count);
            needsRender = true;
          }
        }
        if (a < 1) busy = true;
      } else {
        busy = true; // waiting to come into view
      }

      // The active province lifts; the others settle
      const act = active();
      const k = still ? 1 : 1 - Math.exp(-dt / 90);
      for (const it of items) {
        const target = it.p.code === act ? LIFT : 0;
        if (Math.abs(it.lift - target) > 0.001) {
          it.lift += (target - it.lift) * k;
          if (Math.abs(it.lift - target) <= 0.001) it.lift = target;
          it.group.position.z = it.lift;
          needsRender = true;
          busy = true;
        }
      }
      if (focusArc.visible) {
        const it = items.find((x) => x.p.code === act);
        focusArc.position.z = it ? it.lift : 0;
      }

      // Gentle tilt toward the pointer
      const kt = 1 - Math.exp(-dt / 160);
      const dx = tiltX - world.rotation.x;
      const dy = tiltY - world.rotation.y;
      if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
        world.rotation.x += dx * kt;
        world.rotation.y += dy * kt;
        needsRender = true;
        busy = true;
      }

      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
        this.updateTip(act, items, camera, world, canvas, (key) => (shownTip = key), shownTip);
      }
      if (busy && visible) loop();
    };
    const loop = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    const themeObserver = new MutationObserver(() => {
      applyTheme();
      loop();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    this.setFocus = (code: string | null) => {
      focused = code && items.some((it) => it.p.code === code) ? code : null;
      setActive();
    };

    applyTheme();
    resize();
    this.setFocus(this.focus());

    this.cleanup.push(() => {
      this.setFocus = undefined;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerup', onUp);
      scene.traverse((obj) => {
        const o = obj as { geometry?: { dispose(): void }; material?: { dispose(): void } };
        o.geometry?.dispose();
        o.material?.dispose();
      });
      shadowTex.dispose();
      renderer.dispose();
    });
  }

  /** Place the tooltip above the active province's capital (or hide it). */
  private updateTip(
    code: string | null,
    items: Array<{ p: DrcProvince; cap: InstanceType<Three['Vector3']>; lift: number }>,
    camera: InstanceType<Three['PerspectiveCamera']>,
    world: InstanceType<Three['Group']>,
    canvas: HTMLCanvasElement,
    remember: (key: string) => void,
    previous: string,
  ): void {
    const it = code ? items.find((x) => x.p.code === code) : undefined;
    if (!it) {
      if (previous) {
        remember('');
        this.zone.run(() => this.tip.set(null));
      }
      return;
    }
    world.updateMatrixWorld();
    const v = it.cap.clone();
    v.z += it.lift;
    v.applyMatrix4(world.matrixWorld).project(camera);
    const r = canvas.getBoundingClientRect();
    const x = Math.round(((v.x + 1) / 2) * r.width);
    const y = Math.round(((1 - v.y) / 2) * r.height);
    const key = `${it.p.code}:${x}:${y}`;
    if (key === previous) return;
    remember(key);
    this.zone.run(() =>
      this.tip.set({ x, y, name: it.p.name, capital: it.p.capital, home: it.p.code === 'CD-KN' }),
    );
  }
}
