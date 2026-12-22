import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  ViewChild,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { KINSHASA, forEachLandDot } from '../international-relations/globe/globe.data';

type Three = typeof import('three');

/**
 * A small decorative dot-globe for the error pages.
 * - "digit": stands in for the "0" of "404". The plain "0" stays visible
 *   until (or unless) the globe is ready.
 * - "badge": a small globe above the "Error" label that rocks gently,
 *   with Kinshasa in amber. Nothing shows if 3D is unavailable.
 * The parent keeps the real text for screen readers.
 */
@Component({
  selector: 'app-error-globe',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.badge]': "variant() === 'badge'" },
  template: `
    @if (variant() === 'digit') {
      <span class="zero" [class.hidden]="ready()">0</span>
    }
    <canvas #canvas class="globe" [class.ready]="ready()"></canvas>
  `,
  styles: [
    `
      :host {
        position: relative;
        display: inline-block;
        width: 0.9em;
        height: 1em;
        margin: 0 0.06em;
        vertical-align: -0.1em;
      }
      .zero {
        display: block;
        text-align: center;
        line-height: 1;
        transition: opacity 0.4s ease;
      }
      .zero.hidden {
        opacity: 0;
      }
      .globe {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 1.05em;
        height: 1.05em;
        transform: translate(-50%, -50%);
        opacity: 0;
        transition: opacity 0.6s ease;
        cursor: grab;
        touch-action: pan-y;
      }
      .globe.ready {
        opacity: 1;
      }
      .globe:active {
        cursor: grabbing;
      }
      :host(.badge) {
        display: block;
        width: 96px;
        height: 96px;
        margin: 0 auto 14px;
        vertical-align: baseline;
      }
      :host(.badge) .globe {
        width: 100%;
        height: 100%;
      }
      @media (prefers-reduced-motion: reduce) {
        .zero,
        .globe {
          transition: none;
        }
      }
    `,
  ],
})
export class ErrorGlobeComponent implements AfterViewInit {
  readonly variant = input<'digit' | 'badge'>('digit');

  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  protected readonly ready = signal(false);

  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private cleanup: Array<() => void> = [];
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.cleanup.forEach((fn) => fn());
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || this.shouldSkip()) return;
    void this.start();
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
      return;
    }
    if (this.destroyed) return;
    this.zone.runOutsideAngular(() => {
      try {
        this.build(THREE);
        this.zone.run(() => this.ready.set(true));
      } catch {
        // Keep the plain "0".
      }
    });
  }

  private build(THREE: Three): void {
    const canvas = this.canvasRef.nativeElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const badge = this.variant() === 'badge';
    const homeColor = badge ? 0xffb347 : 0xff5a6a;
    const baseTilt = 0.25;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5.1);

    const globe = new THREE.Group();
    globe.rotation.set(baseTilt, THREE.MathUtils.degToRad(-15), 0);
    scene.add(globe);

    const toVec = (lat: number, lon: number, r = 1) => {
      const la = THREE.MathUtils.degToRad(lat);
      const lo = THREE.MathUtils.degToRad(lon);
      return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
    };

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = dotCanvas.height = 32;
    const ctx = dotCanvas.getContext('2d')!;
    ctx.beginPath();
    ctx.arc(16, 16, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    const dotTexture = new THREE.CanvasTexture(dotCanvas);

    // The 404 page is always dark, so one palette is enough.
    const oceanGeo = new THREE.SphereGeometry(1, 48, 32);
    const oceanMat = new THREE.MeshBasicMaterial({ color: 0x13213a });
    globe.add(new THREE.Mesh(oceanGeo, oceanMat));

    // Outline ring, so the globe reads as the "0" of 404.
    const ringGeo = new THREE.RingGeometry(1.03, 1.13, 96);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x4da3ff, transparent: true, opacity: badge ? 0.55 : 0.9 });
    scene.add(new THREE.Mesh(ringGeo, ringMat));

    const landPositions: number[] = [];
    forEachLandDot((lat, lon) => {
      const v = toVec(lat, lon, 1.002);
      landPositions.push(v.x, v.y, v.z);
    });
    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPositions, 3));
    const landMat = new THREE.PointsMaterial({
      size: 0.055,
      color: 0x8cc8ff,
      map: dotTexture,
      transparent: true,
      alphaTest: 0.3,
      depthWrite: false,
    });
    globe.add(new THREE.Points(landGeo, landMat));

    // Kinshasa: a red dot with a soft pulse.
    const homeVec = toVec(KINSHASA.lat, KINSHASA.lon, 1.01);
    const homeGeo = new THREE.BufferGeometry().setFromPoints([homeVec]);
    const homeMat = new THREE.PointsMaterial({ size: 0.13, color: homeColor, map: dotTexture, transparent: true, alphaTest: 0.3 });
    globe.add(new THREE.Points(homeGeo, homeMat));

    const pulseGeo = new THREE.RingGeometry(0.06, 0.085, 32);
    const pulseMat = new THREE.MeshBasicMaterial({ color: homeColor, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    pulse.position.copy(homeVec);
    pulse.lookAt(homeVec.clone().multiplyScalar(2));
    globe.add(pulse);

    const resize = () => {
      const size = canvas.clientWidth;
      if (!size) return;
      renderer.setSize(size, size, false);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      loop();
    });
    ro.observe(canvas);

    // Drag to spin, with a little inertia.
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let spin = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      spin = dx * 0.012;
      globe.rotation.y += spin;
      globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + dy * 0.01, -0.8, 0.9);
      loop();
    };
    const onUp = () => {
      dragging = false;
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      const still = reduceMotion.matches;

      if (!still && !dragging) {
        globe.rotation.y += dt * 0.00025 + spin;
        spin *= 0.94;
        if (Math.abs(spin) < 0.0001) spin = 0;
        if (badge) {
          // A slow rock, as if slightly off balance.
          globe.rotation.z = Math.sin(now / 900) * 0.12;
        }
      }
      const t = (now % 1800) / 1800;
      const s = still ? 1.4 : 1 + t * 1.6;
      pulse.scale.set(s, s, s);
      pulseMat.opacity = still ? 0.6 : 0.8 * (1 - t);

      renderer.render(scene, camera);
      if (!still && !document.hidden) {
        frame = requestAnimationFrame(draw);
      } else {
        last = 0;
      }
    };
    const loop = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onVisibility = () => {
      if (!document.hidden) loop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    reduceMotion.addEventListener('change', loop);
    loop();

    this.cleanup.push(() => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduceMotion.removeEventListener('change', loop);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      [oceanGeo, ringGeo, landGeo, homeGeo, pulseGeo].forEach((g) => g.dispose());
      [oceanMat, ringMat, landMat, homeMat, pulseMat].forEach((m) => m.dispose());
      dotTexture.dispose();
      renderer.dispose();
    });
  }
}
