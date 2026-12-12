// Project a sampling of the surface of a trefoil onto the profile canvas.
(() => {
  const canvas = document.querySelector('.knot');
  const context = canvas.getContext('2d');
  if (!context) return;

  function curve(t) {
    return [
      Math.sin(t) + 2 * Math.sin(2 * t),
      Math.cos(t) - 2 * Math.cos(2 * t),
      -Math.sin(3 * t)
    ];
  }

  const points = [];
  const tau = 2 * Math.PI;
  for (let i = 0; i < 286; i++) {
    const t = tau * i / 286;
    const center = curve(t);
    const tangent = curve(t + 0.0001).map((value, axis) => value - center[axis]);
    const [dx, dy, dz] = tangent.map(value => value / Math.hypot(...tangent));
    const planar = Math.hypot(dx, dy);
    const normal = [dy / planar, -dx / planar, 0];
    const binormal = [dx * dz / planar, dy * dz / planar, -planar];

    for (let j = 0; j < 60; j++) {
      const angle = tau * j / 60;
      const [x, y, z] = center.map((value, axis) =>
        value + 0.59 * (normal[axis] * Math.cos(angle) + binormal[axis] * Math.sin(angle))
      );
      points.push([x, y, z]);
    }
  }

  function draw(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    context.clearRect(0, 0, canvas.width, canvas.height);
    const paint = context.createLinearGradient(120, 550, 705, 90);
    paint.addColorStop(0, '#5a87b7');
    paint.addColorStop(0.55, '#749cc9');
    paint.addColorStop(1, '#58b9b6');
    context.fillStyle = paint;
    for (const [x, y, z] of points) {
      const depth = cy * z - sy * x;
      const u = cy * x + sy * z;
      const v = cp * y - sp * depth;
      const distance = cp * depth + sp * y;
      const radius = 1.7 + distance * 0.26;
      context.globalAlpha = 0.52 + distance * 0.155;
      context.beginPath();
      context.arc(420 + u * 117, 325 - v * 108, radius, 0, tau);
      context.fill();
    }
  }

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const rest = () => draw(-0.24, 0.32);
  rest();
  let frame;
  canvas.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType !== 'mouse') return;
    const x = event.offsetX / canvas.clientWidth - 0.5;
    const y = event.offsetY / canvas.clientHeight - 0.5;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => draw(-0.24 + x * 0.55, 0.32 + y * 0.5));
  });
  canvas.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    rest();
  });
})();
