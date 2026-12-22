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
import type { BufferGeometry, Material } from 'three';

type Three = typeof import('three');

/**
 * The balance only shows when the explainer is in two columns (992px and up). Narrower,
 * the columns stack, so it is left out and Three.js is never downloaded.
 */
const MIN_WIDTH_QUERY = '(min-width: 992px)';

/**
 * A decorative 3D balance of justice, built from simple shapes (no model file).
 * It swings and settles level when it comes into view, gets a small push on hover,
 * and can be dragged; the loop stops once it is still. Hidden from screen readers.
 *
 * `lean` tips it on purpose: 1 lowers the left pan, -1 the right pan, 0 is level.
 * The home page uses it to illustrate the "advise" and "judge" missions.
 */
@Component({
  selector: 'app-justice-balance',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.on]': 'supported()' },
  template: `<canvas #canvas [class.ready]="ready()"></canvas>`,
  styles: [
    `
      :host {
        display: none;
      }
      :host(.on) {
        display: block;
        width: 100%;
        max-width: 300px;
        aspect-ratio: 300 / 230;
        margin: 0 0 4px;
      }
      canvas {
        display: block;
        width: 100%;
        height: 100%;
        opacity: 0;
        transition: opacity 0.8s ease;
        cursor: grab;
        touch-action: pan-y;
      }
      canvas.ready {
        opacity: 1;
      }
      canvas:active {
        cursor: grabbing;
      }
      @media (max-width: 991px) {
        :host(.on) {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        canvas {
          transition: none;
        }
      }
    `,
  ],
})
export class JusticeBalanceComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  /** 1: left pan down, -1: right pan down, 0: level. */
  readonly lean = input(0);

  protected readonly supported = signal(false);
  protected readonly ready = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private cleanup: Array<() => void> = [];
  private destroyed = false;
  private setLean?: (value: number) => void;

  constructor() {
    effect(() => {
      const value = this.lean();
      this.setLean?.(value);
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.cleanup.forEach((fn) => fn());
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !window.matchMedia(MIN_WIDTH_QUERY).matches || this.shouldSkip()) return;
    // Reserve the space right away so nothing jumps when the 3D view appears.
    this.supported.set(true);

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
    try {
      THREE = await import('three');
    } catch {
      this.supported.set(false);
      return;
    }
    if (this.destroyed) return;
    this.zone.runOutsideAngular(() => {
      try {
        this.build(THREE);
        this.zone.run(() => this.ready.set(true));
      } catch {
        this.zone.run(() => this.supported.set(false));
      }
    });
  }

  private build(THREE: Three): void {
    const host = this.host.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 300 / 230, 0.1, 100);
    camera.position.set(0, 1.55, 6.4);
    camera.lookAt(0, 1.12, 0);

    // Lights: soft sky light, a warm key light and a cool blue rim from behind.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4a60, 1.5));
    const key = new THREE.DirectionalLight(0xfff4e0, 1.8);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x6aa6ff, 1.1);
    rim.position.set(-3, 2.5, -3);
    scene.add(rim);

    const geometries: Array<{ dispose(): void }> = [];
    const track = <T extends { dispose(): void }>(g: T) => (geometries.push(g), g);

    const gold = new THREE.MeshStandardMaterial({ color: 0xe2b54e, metalness: 0.45, roughness: 0.3 });
    const plinth = new THREE.MeshStandardMaterial({ color: 0x1a2942, metalness: 0.15, roughness: 0.55 });
    const plinthTop = new THREE.MeshStandardMaterial({ color: 0x146fa3, metalness: 0.2, roughness: 0.45 });
    const chainMat = new THREE.LineBasicMaterial({ color: 0xb08a2e, transparent: true, opacity: 0.85 });

    const balance = new THREE.Group();
    balance.rotation.y = -0.38; // a three-quarter view shows the depth
    scene.add(balance);

    // Soft round shadow on the ground.
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d')!;
    const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(10, 20, 40, 0.35)');
    grad.addColorStop(1, 'rgba(10, 20, 40, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadow = new THREE.Mesh(track(new THREE.PlaneGeometry(3.6, 1.6)), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.001;
    scene.add(shadow);

    // Stepped base and column.
    const addMesh = (geo: BufferGeometry, mat: Material, y: number) => {
      const m = new THREE.Mesh(track(geo), mat);
      m.position.y = y;
      balance.add(m);
      return m;
    };
    addMesh(new THREE.CylinderGeometry(0.78, 0.84, 0.14, 48), plinth, 0.07);
    addMesh(new THREE.CylinderGeometry(0.56, 0.6, 0.12, 48), plinthTop, 0.2);
    addMesh(new THREE.CylinderGeometry(0.2, 0.26, 0.08, 32), gold, 0.3);
    addMesh(new THREE.CylinderGeometry(0.045, 0.06, 1.9, 24), gold, 1.29);
    addMesh(new THREE.SphereGeometry(0.1, 24, 16), gold, 2.33);
    const PIVOT_Y = 2.18;
    addMesh(new THREE.TorusGeometry(0.08, 0.018, 12, 32), gold, PIVOT_Y);

    // Beam, pivoting at the top of the column.
    const BEAM_HALF = 1.2;
    const beam = new THREE.Group();
    beam.position.y = PIVOT_Y;
    balance.add(beam);
    const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, BEAM_HALF * 2, 16)), gold);
    bar.rotation.z = Math.PI / 2;
    beam.add(bar);
    const needle = new THREE.Mesh(track(new THREE.ConeGeometry(0.035, 0.32, 16)), gold);
    needle.position.y = 0.2;
    beam.add(needle);
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 16, 12)), gold);
      cap.position.x = side * BEAM_HALF;
      beam.add(cap);
    }

    // Two pans hanging from the beam ends on three chains each; they stay upright.
    const HANG = 1.05;
    const PAN_R = 0.46;
    const panProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.18, 0.01),
      new THREE.Vector2(0.34, 0.05),
      new THREE.Vector2(0.43, 0.11),
      new THREE.Vector2(PAN_R, 0.15),
    ];
    const panGeo = track(new THREE.LatheGeometry(panProfile, 48));
    const panMat = gold.clone();
    panMat.side = THREE.DoubleSide;
    const chainPoints: number[] = [];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
      chainPoints.push(0, 0, 0, Math.cos(a) * (PAN_R - 0.02), -HANG + 0.15, Math.sin(a) * (PAN_R - 0.02));
    }
    const chainGeo = track(new THREE.BufferGeometry());
    chainGeo.setAttribute('position', new THREE.Float32BufferAttribute(chainPoints, 3));
    const hangers = [-1, 1].map((side) => {
      const hanger = new THREE.Group();
      hanger.position.x = side * BEAM_HALF;
      const pan = new THREE.Mesh(panGeo, panMat);
      pan.position.y = -HANG;
      hanger.add(pan);
      hanger.add(new THREE.LineSegments(chainGeo, chainMat));
      beam.add(hanger);
      return hanger;
    });

    const applyTheme = () => {
      const dark = isDark();
      plinth.color.setHex(dark ? 0x2c4363 : 0x1a2942);
      plinthTop.color.setHex(dark ? 0x2a7fb8 : 0x146fa3);
      rim.intensity = dark ? 1.6 : 1.1;
      shadowMat.opacity = dark ? 0.6 : 1;
    };
    applyTheme();

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    // Damped spring toward a target angle: angle'' = -K·(angle - target) - C·angle'
    const K = 16;
    const C = 1.5;
    const MAX = 0.42;
    const LEAN_ANGLE = 0.24;
    let target = 0;
    let angle = 0;
    let velocity = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragStartAngle = 0;

    let frame = 0;
    let last = 0;
    let visible = true;
    const draw = (now: number) => {
      frame = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      if (!dragging && !reduceMotion.matches) {
        // Two half-steps keep the spring stable on slow frames.
        for (let i = 0; i < 2; i++) {
          const h = dt / 2;
          velocity += (-K * (angle - target) - C * velocity) * h;
          angle += velocity * h;
        }
      }
      beam.rotation.z = angle;
      for (const hanger of hangers) hanger.rotation.z = -angle;
      renderer.render(scene, camera);

      const moving = dragging || Math.abs(angle - target) > 0.002 || Math.abs(velocity) > 0.005;
      if (moving && visible && !document.hidden && !reduceMotion.matches) {
        frame = requestAnimationFrame(draw);
      } else {
        last = 0;
        if (!dragging && !reduceMotion.matches && Math.abs(angle - target) <= 0.002) {
          angle = target;
          velocity = 0;
        }
      }
    };
    const loop = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    // Swing in the first time it is seen, and again each time it returns to view.
    const io = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries.some((e) => e.isIntersecting);
        if (nowVisible && !visible && !reduceMotion.matches && Math.abs(angle - target) < 0.05) {
          angle = target + 0.3;
          velocity = 0;
        }
        visible = nowVisible;
        if (visible) loop();
      },
      { threshold: 0.35 },
    );
    if (!reduceMotion.matches) angle = 0.3;
    visible = false;
    io.observe(host);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || dragging || reduceMotion.matches) return;
      velocity += velocity >= 0 ? 0.9 : -0.9;
      loop();
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
      dragStartAngle = angle;
      velocity = 0;
      canvas.setPointerCapture(e.pointerId);
      loop();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      angle = THREE.MathUtils.clamp(dragStartAngle - (e.clientX - dragStartX) * 0.006, -MAX, MAX);
      loop();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (reduceMotion.matches) angle = target; // settle at once, without swinging
      loop();
    };

    this.setLean = (value: number) => {
      target = THREE.MathUtils.clamp(value, -1, 1) * LEAN_ANGLE;
      if (reduceMotion.matches && !dragging) angle = target;
      loop();
    };
    this.setLean(this.lean());
    canvas.addEventListener('pointerenter', onEnter);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    const ro = new ResizeObserver(() => {
      resize();
      loop();
    });
    ro.observe(canvas);
    const onVisibility = () => {
      if (!document.hidden) loop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    const themeObserver = new MutationObserver(() => {
      applyTheme();
      loop();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    reduceMotion.addEventListener('change', loop);

    renderer.render(scene, camera);

    this.cleanup.push(() => {
      this.setLean = undefined;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduceMotion.removeEventListener('change', loop);
      canvas.removeEventListener('pointerenter', onEnter);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      geometries.forEach((g) => g.dispose());
      [gold, plinth, plinthTop, chainMat, panMat, shadowMat].forEach((m) => m.dispose());
      shadowTex.dispose();
      renderer.dispose();
    });
  }
}
