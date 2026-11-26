'use client';

import { useEffect, useRef } from 'react';
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { gsap } from 'gsap';

const southeastAsia = new Set([
  '096', '104', '116', '360', '418',
  '458', '608', '626', '702', '704', '764',
]);

const topology = countriesAtlas as unknown as Topology<{
  countries: GeometryCollection;
}>;

const countries = feature(topology, topology.objects.countries).features as Feature<Geometry>[];

export default function RotatingGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resetRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const size = 520;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * ratio;
    canvas.height = size * ratio;

    const context = canvas.getContext('2d');
    if (!context) return;
    context.scale(ratio, ratio);

    const projection = geoOrthographic()
      .translate([size / 2, size / 2])
      .scale(244)
      .clipAngle(90)
      .precision(0.35);
    const path = geoPath(projection, context);
    const state = { longitude: 105 };

    const draw = () => {
      projection.rotate([-state.longitude, -10, 0]);
      context.clearRect(0, 0, size, size);

      const ocean = context.createRadialGradient(190, 145, 35, 260, 260, 270);
      ocean.addColorStop(0, 'rgba(95, 230, 160, 0.2)');
      ocean.addColorStop(0.58, 'rgba(6, 102, 83, 0.46)');
      ocean.addColorStop(1, 'rgba(4, 26, 20, 0.82)');
      context.beginPath();
      path({ type: 'Sphere' });
      context.fillStyle = ocean;
      context.fill();
      context.strokeStyle = 'rgba(234, 255, 245, 0.52)';
      context.lineWidth = 1.2;
      context.stroke();

      context.beginPath();
      path(geoGraticule10());
      context.strokeStyle = 'rgba(234, 255, 245, 0.1)';
      context.lineWidth = 0.65;
      context.stroke();

      for (const country of countries) {
        const id = String(country.id ?? '').padStart(3, '0');
        const highlighted = southeastAsia.has(id);
        context.beginPath();
        path(country);
        context.fillStyle = highlighted ? '#5fe6a0' : 'rgba(234, 255, 245, 0.13)';
        context.fill();
        context.strokeStyle = highlighted
          ? 'rgba(234, 255, 245, 0.96)'
          : 'rgba(234, 255, 245, 0.22)';
        context.lineWidth = highlighted ? 1.05 : 0.45;
        context.stroke();
      }
    };

    draw();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      resetRef.current = () => {
        state.longitude = 105;
        draw();
      };
      return;
    }

    let rotation: gsap.core.Tween;
    let resetTween: gsap.core.Tween | undefined;

    const startRotation = () => {
      rotation = gsap.to(state, {
        longitude: state.longitude + 360,
        duration: 120,
        ease: 'none',
        repeat: -1,
        onUpdate: draw,
        onRepeat: () => window.dispatchEvent(new Event('scene:globe-cycle')),
      });
    };

    startRotation();

    resetRef.current = () => {
      rotation.kill();
      resetTween?.kill();

      const target = 105 + Math.round((state.longitude - 105) / 360) * 360;
      const distance = Math.abs(target - state.longitude);
      resetTween = gsap.to(state, {
        longitude: target,
        duration: gsap.utils.clamp(0.65, 1.8, distance / 110),
        ease: 'power3.inOut',
        onUpdate: draw,
        onComplete: startRotation,
      });
    };

    return () => {
      rotation.kill();
      resetTween?.kill();
      resetRef.current = () => undefined;
    };
  }, []);

  return <figure className="hero-globe">
    <div className="globe-halo" aria-hidden="true" />
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Rotating globe with Southeast Asian countries highlighted"
    />
    <figcaption>
      <button type="button" onClick={() => {
        resetRef.current();
        window.dispatchEvent(new Event('scene:globe-reset'));
      }} aria-label="Reset globe to Southeast Asia">
        <span aria-hidden="true" />Southeast Asia highlighted
      </button>
    </figcaption>
  </figure>;
}
