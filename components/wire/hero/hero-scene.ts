import type { HeroParams } from "./hero-timeline";
import { drawStrand, type Light, type MetalPalette } from "../render/metal-material";
import { makeProjected, project, type Projected } from "../model/project";
import type { Camera, Vec3 } from "../model/types";
import { clamp01, easeOutPower3 } from "../model/easing";

const SAMPLES = 60;
/** Lighting segments per strand. Coarser than the product stage on purpose:
 *  the hero draws over a hundred strands at once and the budget is 60fps. */
const CHUNK = 12;

/** Half the width of one fence panel, post to post. */
const SPAN = 1.35;

/* Heights. Screen y grows downward, so the top of the fence is negative. */
const MESH_TOP = -0.575;
const MESH_BOTTOM = 0.575;
/** Posts stand a little proud of the mesh, into the ground and up to the barbed wire. */
const POST_TOP = -0.95;
const POST_FOOT = 0.72;
/** Two barbed strands above the top rail, carried on the post tops. */
const BARBED_ROWS = [-0.71, -0.86];
/** Spacing of barbs along a barbed strand. */
const BARB_PITCH = 0.3;

/** Posts sit just behind the mesh, which is fixed to their front face. */
const POST_Z = 0.06;

type Buffers = {
  pts: Vec3[];
  proj: Projected[];
};

function makeBuffers(): Buffers {
  const pts: Vec3[] = [];
  const proj: Projected[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    pts.push({ x: 0, y: 0, z: 0 });
    proj.push(makeProjected());
  }
  return { pts, proj };
}

type Item = {
  b: Buffers;
  /** Samples actually used. A barb needs two; a strand needs all of them. */
  count: number;
  depth: number;
  width: number;
  alpha: number;
  blur: number;
};

/**
 * The opening sequence: one wire, put under tension, multiplied, woven, and
 * finally seen from far enough back to be what it was always going to be, a
 * fence line. Posts set into the ground, a top rail, and barbed wire along the
 * top, which is what separates a fence from a net in a single glance.
 *
 * Drawn back to front. A couple of strands pass close to the camera and are
 * softened, which gives the frame depth without any post-processing pass.
 */
export class HeroScene {
  private pool: Buffers[] = [];
  private slot = 0;
  private items: Item[] = [];
  private cam: Camera = { rotY: 0, rotX: 0, dist: 3, zoom: 1 };
  private width = 0;
  private height = 0;

  /**
   * Samples `point` along s from 0 to 1, projects it, and queues the strand.
   * The point function writes into `out` so nothing is allocated per frame.
   */
  private strand(
    count: number,
    point: (s: number, out: Vec3) => void,
    width: number,
    alpha: number,
    blur = 0,
  ) {
    if (alpha <= 0.01) return;
    let b = this.pool[this.slot];
    if (!b) {
      b = makeBuffers();
      this.pool[this.slot] = b;
    }
    this.slot++;

    let depth = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let k = 0; k < count; k++) {
      const pt = b.pts[k];
      point(count === 1 ? 0 : k / (count - 1), pt);
      const pr = project(pt, this.cam, this.width, this.height, b.proj[k]);
      depth += pr.depth;
      if (pr.x < minX) minX = pr.x;
      if (pr.x > maxX) maxX = pr.x;
      if (pr.y < minY) minY = pr.y;
      if (pr.y > maxY) maxY = pr.y;
    }

    // The fence runs well past both edges of the frame. Projecting is cheap;
    // stroking is not, so anything wholly off canvas is dropped here.
    const margin = width * 3 + blur * 2;
    if (
      maxX < -margin ||
      minX > this.width + margin ||
      maxY < -margin ||
      minY > this.height + margin
    ) {
      return;
    }

    this.items.push({ b, count, depth: depth / count, width, alpha, blur });
  }

  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    p: HeroParams,
    time: number,
    px: number,
    py: number,
    palette: MetalPalette,
  ) {
    this.drawAtmosphere(ctx, width, height, p.haze);

    this.width = width;
    this.height = height;
    this.slot = 0;
    this.items.length = 0;

    // Roughly two degrees of pointer influence. Felt, not noticed.
    this.cam.rotY = p.camRotY + px * 0.035;
    this.cam.rotX = p.camRotX + py * 0.022;
    this.cam.dist = p.camDist;
    this.cam.zoom = p.camZoom;

    const lightAngle = -2.15 + Math.sin(time * 0.16) * 0.22 + px * 0.1;
    const light: Light = { x: Math.cos(lightAngle), y: Math.sin(lightAngle) };

    const unit = Math.min(width, height);
    const baseWidth = unit * 0.0075;

    // The weave's over-and-under is visible while the wire is still material,
    // and all but gone once it is a finished, tensioned panel.
    const weaveDepth = 1 - p.taut * 0.85;

    // Posts are shared by neighbouring panels, so they are collected by
    // position and drawn once, at the stronger of the two panels' alpha.
    const posts = new Map<number, number>();

    const panelCount = 1 + 2 * Math.ceil(p.panels / 2);
    for (let panel = 0; panel < panelCount; panel++) {
      // Panels alternate outward from the centre so the fence grows both ways.
      const dir = panel === 0 ? 0 : panel % 2 === 1 ? 1 : -1;
      const step = Math.ceil(panel / 2);
      const panelAlpha = panel === 0 ? 1 : clamp01(p.panels - (panel - 1));
      if (panelAlpha <= 0.01) continue;

      const left = dir * step * SPAN * 2 - SPAN;
      const right = left + SPAN * 2;

      // Line wires, running post to post.
      const wholeWires = Math.ceil(p.wires);
      for (let i = 0; i < wholeWires; i++) {
        const alpha = clamp01(p.wires - i) * panelAlpha;
        const row = wholeWires === 1 ? 0.5 : i / (wholeWires - 1);
        const y = MESH_TOP + row * (MESH_BOTTOM - MESH_TOP);
        this.strand(
          SAMPLES,
          (s, pt) => {
            pt.x = left + s * (right - left);
            pt.y = (wholeWires === 1 ? 0 : y) + Math.sin(s * Math.PI) * p.bend * 0.14;
            pt.z = Math.sin(s * Math.PI * 11) * 0.0045 * p.verticals * weaveDepth;
          },
          baseWidth,
          alpha,
        );
      }

      // Stay wires, crossing them.
      const wholeVerts = Math.ceil(p.verticals);
      for (let i = 0; i < wholeVerts; i++) {
        const alpha = clamp01(p.verticals - i) * panelAlpha;
        const col = wholeVerts === 1 ? 0.5 : i / (wholeVerts - 1);
        const x = left + col * (right - left);
        this.strand(
          SAMPLES,
          (s, pt) => {
            pt.x = x;
            pt.y = MESH_TOP + s * (MESH_BOTTOM - MESH_TOP);
            pt.z = -Math.sin(s * Math.PI * 9) * 0.03 * weaveDepth;
          },
          baseWidth * 0.92,
          alpha,
        );
      }

      const structure = p.posts * panelAlpha;
      if (structure > 0.01) {
        for (const x of [left, right]) {
          const key = Math.round(x * 100);
          posts.set(key, Math.max(posts.get(key) ?? 0, structure));
        }

        // Top rail: a pipe along the head of the mesh, post to post.
        this.strand(
          SAMPLES,
          (s, pt) => {
            pt.x = left + s * (right - left);
            pt.y = MESH_TOP - 0.015;
            pt.z = POST_Z * 0.5;
          },
          baseWidth * 2.1,
          structure,
        );
      }

      const barbed = p.barbed * panelAlpha;
      if (barbed > 0.01) this.barbedWire(left, right, baseWidth, barbed);
    }

    // Posts: round steel, set into the ground, standing above the rail to carry
    // the barbed wire.
    for (const [key, alpha] of posts) {
      const x = key / 100;
      this.strand(
        SAMPLES,
        (s, pt) => {
          pt.x = x;
          pt.y = POST_TOP + s * (POST_FOOT - POST_TOP);
          pt.z = POST_Z;
        },
        baseWidth * 2.8,
        alpha,
      );
    }

    // Foreground: two strands close to the camera, softened. They exist to put
    // something out of focus in front of the subject, the way a long lens does.
    const near = easeOutPower3(clamp01((p.panels - 0.4) / 3.2));
    if (near > 0.01) {
      for (let i = 0; i < 2; i++) {
        this.strand(
          SAMPLES,
          (s, pt) => {
            pt.x = (s - 0.5) * 4;
            pt.y = (i === 0 ? -0.62 : 0.74) + Math.sin(s * Math.PI * 0.7 + time * 0.1) * 0.06;
            pt.z = -1.35;
          },
          baseWidth * 2.2,
          near * 0.26,
          unit * 0.008,
        );
      }
    }

    const items = this.items;
    items.sort((l, r) => r.depth - l.depth);

    // Reveal draws each strand out of the dark along its length rather than
    // fading it in as a whole, so it reads as material being fed through.
    const reveal = clamp01(p.reveal);
    for (const item of items) {
      const shown = Math.max(2, Math.round(item.count * reveal));
      const pts = item.b.proj.slice(0, shown);
      ctx.save();
      if (item.blur > 0) ctx.filter = `blur(${item.blur.toFixed(1)}px)`;
      drawStrand(ctx, pts, item.width, light, palette, CHUNK, item.alpha);
      ctx.restore();
    }
  }

  /**
   * Two strands twisted together, with four-point barbs at a regular pitch:
   * what barbed wire actually is, and another product the company makes.
   */
  private barbedWire(left: number, right: number, baseWidth: number, alpha: number) {
    const length = right - left;
    const twists = Math.round(length / 0.09);

    for (const y of BARBED_ROWS) {
      for (let strand = 0; strand < 2; strand++) {
        const phase = strand * Math.PI;
        this.strand(
          SAMPLES,
          (s, pt) => {
            const a = s * twists * Math.PI * 2 + phase;
            pt.x = left + s * length;
            pt.y = y + Math.sin(a) * 0.009;
            pt.z = POST_Z * 0.5 + Math.cos(a) * 0.009;
          },
          baseWidth * 0.7,
          alpha,
        );
      }

      // Barbs: two short crossed wires, offset half a pitch from the posts so
      // none lands on top of one.
      const barbs = Math.floor(length / BARB_PITCH);
      for (let i = 0; i < barbs; i++) {
        const x = left + (i + 0.5) * (length / barbs);
        for (let arm = 0; arm < 2; arm++) {
          const sign = arm === 0 ? 1 : -1;
          this.strand(
            2,
            (s, pt) => {
              const t = s * 2 - 1;
              pt.x = x + t * 0.022;
              pt.y = y + t * 0.03 * sign;
              pt.z = POST_Z * 0.5 + t * 0.022 * sign;
            },
            baseWidth * 0.6,
            alpha,
          );
        }
      }
    }
  }

  private drawAtmosphere(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    haze: number,
  ) {
    // Never a flat black field. A dark room still has a gradient in it.
    const g = ctx.createRadialGradient(
      width * 0.62,
      height * 0.3,
      0,
      width * 0.62,
      height * 0.3,
      Math.max(width, height) * 0.9,
    );
    g.addColorStop(0, `rgb(33 35 35 / ${(0.55 * haze).toFixed(3)})`);
    g.addColorStop(0.55, `rgb(23 25 25 / ${(0.3 * haze).toFixed(3)})`);
    g.addColorStop(1, "rgb(13 14 14 / 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
}
