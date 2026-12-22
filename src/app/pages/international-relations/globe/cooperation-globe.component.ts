import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nService } from '../../../i18n/i18n.service';
import { GlobePartner, KINSHASA, PARTNERS, forEachLandDot } from './globe.data';

type Three = typeof import('three');

interface Palette {
  ocean: number;
  land: number;
  landOpacity: number;
  partner: number;
  home: number;
  arc: number;
  arcOpacity: number;
  glow: number;
}

const LIGHT: Palette = {
  ocean: 0xeaf2f9,
  land: 0x5d7f9e,
  landOpacity: 0.9,
  partner: 0x146fa3,
  home: 0xce1021,
  arc: 0x146fa3,
  arcOpacity: 0.45,
  glow: 0x7fb8de,
};

const DARK: Palette = {
  ocean: 0x14243a,
  land: 0x6f90ad,
  landOpacity: 0.9,
  partner: 0x4fc3f7,
  home: 0xff5a6a,
  arc: 0x4fc3f7,
  arcOpacity: 0.5,
  glow: 0x2a6fa8,
};

/** Languages the browser cannot reliably name countries in: show French names instead. */
const FRENCH_NAME_LANGS = new Set(['ln', 'kg', 'ts']);

/**
 * A slowly turning globe showing the Conseil d'État's partner courts, with arcs from Kinshasa.
 * Three.js is downloaded only when the globe scrolls into view. On devices without WebGL,
 * with data saving on, or with very little memory, nothing is drawn and the page's text list
 * of countries stands on its own. With reduced motion on, the globe stays still but can be dragged.
 */
@Component({
  selector: 'app-cooperation-globe',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="globe" #host [class.is-ready]="ready()" [class.is-off]="unsupported()">
      <canvas #canvas aria-hidden="true"></canvas>
      @if (tooltip(); as tip) {
        <div class="globe-tooltip" [style.left.px]="tip.x" [style.top.px]="tip.y" aria-hidden="true">
          {{ tip.name }}
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .globe {
      position: relative;
      width: 100%;
      max-width: 520px;
      aspect-ratio: 1 / 1;
      margin: 0 auto;
      opacity: 0;
      transition: opacity 0.6s ease;
      touch-action: pan-y;
    }
    .globe.is-ready { opacity: 1; }
    .globe.is-off { display: none; }
    canvas { display: block; width: 100%; height: 100%; cursor: grab; }
    canvas:active { cursor: grabbing; }
    .globe-tooltip {
      position: absolute;
      transform: translate(-50%, calc(-100% - 12px));
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      background: #1a2942;
      color: #fff;
      font-size: 0.8rem;
      font-weight: 600;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
    }
    :host-context([data-theme="dark"]) .globe-tooltip { background: #f0f6fc; color: #0b1a2a; }
    @media (prefers-reduced-motion: reduce) { .globe { transition: none; } }
  `],
})
export class CooperationGlobeComponent implements AfterViewInit {
  @ViewChild('host', { static: true }) private hostRef!: ElementRef<HTMLDivElement>;
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly i18n = inject(I18nService);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** ISO code of a partner country to turn to and highlight (driven by the page's list), or null. */
  readonly focus = input<string | null>(null);

  readonly ready = signal(false);
  readonly unsupported = signal(false);
  readonly tooltip = signal<{ x: number; y: number; name: string } | null>(null);

  private readonly countryNames = computed(() => {
    const lang = this.i18n.activeLang();
    const locale = FRENCH_NAME_LANGS.has(lang) ? 'fr' : lang;
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([locale, 'fr'], { type: 'region' });
    } catch {
      names = null;
    }
    const map = new Map<string, string>();
    for (const p of [KINSHASA, ...PARTNERS]) {
      const name = names?.of(p.code);
      map.set(p.code, name && name !== p.code ? name : p.nameFr);
    }
    return map;
  });

  private cleanup: Array<() => void> = [];

  constructor() {
    effect(() => {
      const code = this.focus();
      this.setFocus?.(code);
    });
    // Keep an open tooltip in the active language.
    effect(() => {
      const names = this.countryNames();
      const tip = this.tooltip();
      if (tip && this.hoveredCode) {
        const name = names.get(this.hoveredCode);
        if (name && name !== tip.name) this.tooltip.set({ ...tip, name });
      }
    });
    this.destroyRef.onDestroy(() => this.cleanup.forEach((fn) => fn()));
  }

  private hoveredCode: string | null = null;
  private setFocus?: (code: string | null) => void;

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    if (this.shouldSkip()) {
      this.unsupported.set(true);
      return;
    }
    // Download Three.js only when the globe is about to be seen.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void this.start();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(this.hostRef.nativeElement);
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
      this.unsupported.set(true);
      return;
    }
    this.zone.runOutsideAngular(() => {
      try {
        this.build(THREE);
      } catch {
        this.zone.run(() => this.unsupported.set(true));
      }
    });
  }

  private build(THREE: Three): void {
    const host = this.hostRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 4.6);

    const globe = new THREE.Group();
    scene.add(globe);

    const toVec = (lat: number, lon: number, r = 1) => {
      const la = THREE.MathUtils.degToRad(lat);
      const lo = THREE.MathUtils.degToRad(lon);
      return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
    };

    // Round dot texture so points are circles, not squares.
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = dotCanvas.height = 64;
    const ctx = dotCanvas.getContext('2d')!;
    ctx.beginPath();
    ctx.arc(32, 32, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    const dotTexture = new THREE.CanvasTexture(dotCanvas);

    // Ocean sphere
    const oceanMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ocean = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), oceanMat);
    globe.add(ocean);

    // Soft halo around the globe
    const glowMat = new THREE.ShaderMaterial({
      uniforms: { glowColor: { value: new THREE.Color(0xffffff) } },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        void main() {
          float i = clamp(pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0), 0.0, 1.0);
          gl_FragColor = vec4(glowColor, i * 0.55);
        }`,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.1, 48, 32), glowMat));

    // Land dots
    const landPositions: number[] = [];
    forEachLandDot((lat, lon) => {
      const v = toVec(lat, lon, 1.002);
      landPositions.push(v.x, v.y, v.z);
    });
    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPositions, 3));
    const landMat = new THREE.PointsMaterial({ size: 0.03, map: dotTexture, transparent: true, alphaTest: 0.3, depthWrite: false });
    globe.add(new THREE.Points(landGeo, landMat));

    // Partner markers and home marker
    const partnerVecs = PARTNERS.map((p) => toVec(p.lat, p.lon, 1.006));
    const partnerGeo = new THREE.BufferGeometry().setFromPoints(partnerVecs);
    const partnerMat = new THREE.PointsMaterial({ size: 0.075, map: dotTexture, transparent: true, alphaTest: 0.3 });
    globe.add(new THREE.Points(partnerGeo, partnerMat));

    const homeVec = toVec(KINSHASA.lat, KINSHASA.lon, 1.008);
    const homeMat = new THREE.PointsMaterial({ size: 0.1, map: dotTexture, transparent: true, alphaTest: 0.3 });
    globe.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints([homeVec]), homeMat));

    // Pulsing ring around Kinshasa
    const ringMat = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.04, 40), ringMat);
    ring.position.copy(homeVec);
    ring.lookAt(homeVec.clone().multiplyScalar(2));
    globe.add(ring);

    // Arcs from Kinshasa to each partner
    const ARC_POINTS = 48;
    const arcCurves: InstanceType<Three['QuadraticBezierCurve3']>[] = [];
    const arcMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const arcLines: InstanceType<Three['Line']>[] = [];
    const arcCurveByCode = new Map<string, InstanceType<Three['QuadraticBezierCurve3']>>();
    PARTNERS.forEach((p, idx) => {
      const end = partnerVecs[idx];
      const dist = homeVec.distanceTo(end);
      if (dist < 0.02) return; // Brazzaville sits across the river from Kinshasa
      const mid = homeVec.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(1 + dist * 0.35);
      const curve = new THREE.QuadraticBezierCurve3(homeVec, mid, end);
      arcCurves.push(curve);
      arcCurveByCode.set(p.code, curve);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(ARC_POINTS));
      const line = new THREE.Line(geo, arcMat);
      geo.setDrawRange(0, 0);
      arcLines.push(line);
      globe.add(line);
    });

    // Small lights travelling along the arcs
    const travelGeo = new THREE.BufferGeometry();
    const travelPos = new Float32Array(arcCurves.length * 3);
    travelGeo.setAttribute('position', new THREE.BufferAttribute(travelPos, 3));
    const travelMat = new THREE.PointsMaterial({ size: 0.035, map: dotTexture, transparent: true, alphaTest: 0.3, depthWrite: false });
    const travelers = new THREE.Points(travelGeo, travelMat);
    globe.add(travelers);
    const travelOffsets = arcCurves.map((_, i) => (i * 0.137) % 1);

    // Highlight for a country chosen from the page's list: a larger dot, a pulsing ring
    // and its arc drawn in full while the other arcs fade back.
    const focusRingMat = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const focusRing = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.05, 40), focusRingMat);
    const focusDotMat = new THREE.PointsMaterial({ size: 0.12, map: dotTexture, transparent: true, alphaTest: 0.3 });
    const focusDotGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]);
    const focusDot = new THREE.Points(focusDotGeo, focusDotMat);
    const focusArcMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    const focusArc = new THREE.Line(new THREE.BufferGeometry(), focusArcMat);
    focusRing.visible = focusDot.visible = focusArc.visible = false;
    globe.add(focusRing, focusDot, focusArc);
    let focusCode: string | null = null;
    let focusVec: InstanceType<Three['Vector3']> | null = null;
    let steering = false;
    let targetX = 0;
    let targetY = 0;

    // Colours follow the site theme
    const applyTheme = () => {
      const pal = document.documentElement.getAttribute('data-theme') === 'dark' ? DARK : LIGHT;
      oceanMat.color.setHex(pal.ocean);
      landMat.color.setHex(pal.land);
      landMat.opacity = pal.landOpacity;
      partnerMat.color.setHex(pal.partner);
      homeMat.color.setHex(pal.home);
      ringMat.color.setHex(pal.home);
      arcMat.color.setHex(pal.arc);
      arcMat.opacity = focusCode ? pal.arcOpacity * 0.35 : pal.arcOpacity;
      focusRingMat.color.setHex(pal.partner);
      focusDotMat.color.setHex(pal.partner);
      focusArcMat.color.setHex(pal.arc);
      focusArcMat.opacity = 1;
      travelMat.color.setHex(pal.partner);
      glowMat.uniforms['glowColor'].value.setHex(pal.glow);
      needsRender = true;
    };
    const themeObserver = new MutationObserver(() => {
      applyTheme();
      loop();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Start with Africa facing the visitor
    const baseTilt = 0.18;
    globe.rotation.set(baseTilt, -THREE.MathUtils.degToRad(KINSHASA.lon), 0);

    // Size
    const resize = () => {
      const w = host.clientWidth || 1;
      renderer.setSize(w, w, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      needsRender = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Drag to turn; tap or hover a point to see the country
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    let resumeAt = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        globe.rotation.y += dx * 0.006;
        globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + dy * 0.004, -0.7, 0.9);
        resumeAt = performance.now() + 2500;
        steering = false;
        this.setTooltip(null);
        needsRender = true;
      } else if (e.pointerType === 'mouse' && !focusCode) {
        this.pick(e, camera, globe, partnerVecs, homeVec, THREE);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && moved < 6 && !focusCode) this.pick(e, camera, globe, partnerVecs, homeVec, THREE);
      dragging = false;
      resumeAt = performance.now() + 2500;
    };
    const onLeave = () => {
      if (!dragging) this.setTooltip(null);
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);

    // Draw only while visible on screen and the tab is in front
    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) loop();
    });
    io.observe(host);
    const onVisibility = () => {
      if (!document.hidden) loop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let frame = 0;
    let running = false;
    let needsRender = true;
    let last = performance.now();
    const introStart = last;
    const INTRO_MS = 1600;

    const s2 = (now: number) => (now % 2400) / 2400;
    const tick = (now: number) => {
      running = false;
      if (!visible || document.hidden) return;
      const dt = Math.min(now - last, 64);
      last = now;
      const still = reduceMotion.matches;

      // Arcs draw out from Kinshasa once, then stay
      const introT = still ? 1 : Math.min((now - introStart) / INTRO_MS, 1);
      const eased = 1 - Math.pow(1 - introT, 3);
      for (const line of arcLines) line.geometry.setDrawRange(0, Math.ceil(eased * (ARC_POINTS + 1)));

      // Turn smoothly toward a country chosen from the list
      if (steering && !dragging) {
        const k = 1 - Math.exp(-dt / 220);
        globe.rotation.y += (targetY - globe.rotation.y) * k;
        globe.rotation.x += (targetX - globe.rotation.x) * k;
        if (Math.abs(targetY - globe.rotation.y) < 0.002 && Math.abs(targetX - globe.rotation.x) < 0.002) steering = false;
        needsRender = true;
      }

      if (!still) {
        if (!dragging && !focusCode && now > resumeAt) globe.rotation.y += dt * 0.00004;
        if (focusRing.visible) focusRing.scale.setScalar(1 + s2(now) * 1.4);
        const s = (now % 2400) / 2400;
        ring.scale.setScalar(1 + s * 1.6);
        ringMat.opacity = 0.8 * (1 - s);
        travelers.visible = introT >= 1;
        arcCurves.forEach((curve, i) => {
          const t = ((now / 3200) + travelOffsets[i]) % 1;
          const p = curve.getPoint(t);
          travelPos[i * 3] = p.x;
          travelPos[i * 3 + 1] = p.y;
          travelPos[i * 3 + 2] = p.z;
        });
        travelGeo.attributes['position'].needsUpdate = true;
        needsRender = true;
      } else {
        ring.scale.setScalar(1.6);
        ringMat.opacity = 0.5;
        travelers.visible = false;
        focusRing.scale.setScalar(1.5);
      }

      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
        if (focusCode && focusVec && !dragging) this.labelFocus(focusCode, focusVec, camera, globe);
      }
      // Keep animating unless everything is still and settled
      if (!still || dragging || introT < 1 || steering) loop();
    };
    const loop = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    // A still globe (reduced motion) still needs a new frame after a drag
    const kick = () => loop();
    canvas.addEventListener('pointermove', kick);

    this.setFocus = (code: string | null) => {
      const idx = code ? PARTNERS.findIndex((p) => p.code === code) : -1;
      if (idx < 0) {
        focusCode = null;
        focusVec = null;
        steering = false;
        focusRing.visible = focusDot.visible = focusArc.visible = false;
        resumeAt = performance.now() + 1500;
        this.setTooltip(null);
      } else {
        const p = PARTNERS[idx];
        focusCode = p.code;
        focusVec = partnerVecs[idx];
        focusRing.position.copy(focusVec);
        focusRing.lookAt(focusVec.clone().multiplyScalar(2));
        focusDotGeo.attributes['position'].setXYZ(0, focusVec.x, focusVec.y, focusVec.z);
        focusDotGeo.attributes['position'].needsUpdate = true;
        const curve = arcCurveByCode.get(p.code);
        if (curve) {
          focusArc.geometry.dispose();
          focusArc.geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(ARC_POINTS));
        }
        focusArc.visible = !!curve;
        focusRing.visible = focusDot.visible = true;
        // Turn the shortest way so the country faces the visitor
        const TAU = Math.PI * 2;
        let delta = (-THREE.MathUtils.degToRad(p.lon) - globe.rotation.y) % TAU;
        if (delta > Math.PI) delta -= TAU;
        if (delta < -Math.PI) delta += TAU;
        targetY = globe.rotation.y + delta;
        targetX = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(p.lat), -0.7, 0.9);
        steering = true;
        if (reduceMotion.matches) {
          globe.rotation.y = targetY;
          globe.rotation.x = targetX;
          steering = false;
        }
      }
      applyTheme();
      loop();
    };

    applyTheme();
    resize();
    this.setFocus(this.focus());
    loop();
    this.zone.run(() => this.ready.set(true));

    this.cleanup.push(() => {
      this.setFocus = undefined;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointermove', kick);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      scene.traverse((obj) => {
        const o = obj as { geometry?: { dispose(): void }; material?: { dispose(): void } };
        o.geometry?.dispose();
        o.material?.dispose();
      });
      dotTexture.dispose();
      renderer.dispose();
    });
  }

  /** Show the name of the point under the pointer, if any. */
  private pick(
    e: PointerEvent,
    camera: InstanceType<Three['PerspectiveCamera']>,
    globe: InstanceType<Three['Group']>,
    partnerVecs: InstanceType<Three['Vector3']>[],
    homeVec: InstanceType<Three['Vector3']>,
    THREE: Three,
  ): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const camDir = camera.position.clone().normalize();
    let best: { d: number; x: number; y: number; code: string } | null = null;
    const candidates: Array<[InstanceType<Three['Vector3']>, GlobePartner | typeof KINSHASA]> = [
      [homeVec, KINSHASA],
      ...partnerVecs.map((v, i) => [v, PARTNERS[i]] as [InstanceType<Three['Vector3']>, GlobePartner]),
    ];
    for (const [v, p] of candidates) {
      const world = v.clone().applyMatrix4(globe.matrixWorld);
      if (world.clone().normalize().dot(camDir) < 0.15) continue; // on the far side
      const s = world.project(camera);
      const x = ((s.x + 1) / 2) * rect.width;
      const y = ((1 - s.y) / 2) * rect.height;
      const d = Math.hypot(x - px, y - py);
      if (d < 16 && (!best || d < best.d)) best = { d, x, y, code: p.code };
    }
    void THREE;
    if (best) {
      this.hoveredCode = best.code;
      const name = this.countryNames().get(best.code) ?? best.code;
      this.setTooltip({ x: best.x, y: best.y, name });
    } else {
      this.setTooltip(null);
    }
  }

  /** Keep the chosen country's name next to its point while it is on the near side. */
  private labelFocus(
    code: string,
    vec: InstanceType<Three['Vector3']>,
    camera: InstanceType<Three['PerspectiveCamera']>,
    globe: InstanceType<Three['Group']>,
  ): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    globe.updateMatrixWorld();
    const world = vec.clone().applyMatrix4(globe.matrixWorld);
    if (world.clone().normalize().dot(camera.position.clone().normalize()) < 0.15) {
      this.setTooltip(null);
      return;
    }
    const sp = world.project(camera);
    this.hoveredCode = code;
    this.setTooltip({
      x: ((sp.x + 1) / 2) * rect.width,
      y: ((1 - sp.y) / 2) * rect.height,
      name: this.countryNames().get(code) ?? code,
    });
  }

  private setTooltip(value: { x: number; y: number; name: string } | null): void {
    const current = this.tooltip();
    if (!value && !current) return;
    if (value && current && value.name === current.name && Math.abs(value.x - current.x) < 1 && Math.abs(value.y - current.y) < 1) return;
    if (!value) this.hoveredCode = null;
    this.zone.run(() => this.tooltip.set(value));
  }
}
