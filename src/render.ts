import type { Body, Camera } from './types';

// Precompute stars
const NUM_STARS = 400;
const stars = Array.from({ length: NUM_STARS }, () => ({
    x: (Math.random() - 0.5) * 5000, // World space distribution
    y: (Math.random() - 0.5) * 5000,
    size: Math.random() * 1.5,
    alpha: Math.random() * 0.5 + 0.2
}));

export function drawScene(ctx: CanvasRenderingContext2D, width: number, height: number, bodies: Body[], camera: Camera) {
    // 1. Trails (Fade effect)
    // Instead of clearRect, draw semi-transparent black
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Adjust alpha for trail length
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    // Transform helper
    const toScreen = (x: number, y: number) => {
        return {
            x: cx + (x - camera.x) * camera.zoom,
            y: cy + (y - camera.y) * camera.zoom
        };
    };

    // 2. Starfield (Parallax?)
    // Let's do simple parallax: stars move slightly slower than camera
    ctx.fillStyle = '#fff';
    stars.forEach(star => {
        // Parallax factor 0.1
        const screenX = cx + (star.x - camera.x * 0.1) * camera.zoom;
        const screenY = cy + (star.y - camera.y * 0.1) * camera.zoom;

        // Wrap stars to keep them on screen? Or just huge field. 
        // Huge field is easier vs wrap logic.

        ctx.globalAlpha = star.alpha;
        ctx.beginPath();
        ctx.arc(screenX, screenY, star.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // 3. Sun
    const sunPos = toScreen(0, 0);
    ctx.beginPath();
    ctx.arc(sunPos.x, sunPos.y, 8 * camera.zoom, 0, Math.PI * 2);
    ctx.fillStyle = '#ffeecc';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffaa33';
    ctx.fill();
    ctx.shadowBlur = 0;

    // 4. Orbits (Select few)
    // Draw Neptune Orbit
    drawOrbit(ctx, NEPTUNE_ORBIT(), camera, cx, cy, '#334466', 1);

    // Draw Planet 9 Orbit (find it in bodies)
    const p9 = bodies.find(b => b.isPlanet9);
    if (p9) {
        drawOrbit(ctx, p9, camera, cx, cy, '#443355', 2, true);
    }

    // Draw a few random TNO orbits (e.g., every 50th)
    ctx.lineWidth = 0.5;
    for (let i = 0; i < bodies.length; i += 50) {
        if (bodies[i].id >= 0) { // TNO
            drawOrbit(ctx, bodies[i], camera, cx, cy, 'rgba(255, 255, 255, 0.05)', 0.5);
        }
    }

    // 5. Bodies
    for (const body of bodies) {
        const pos = toScreen(body.x, body.y);

        // Culling (simple box, or just radius)
        if (pos.x < -10 || pos.x > width + 10 || pos.y < -10 || pos.y > height + 10) continue;

        const size = body.isPlanet9 ? body.size * 1.5 * camera.zoom : body.size * Math.max(0.5, camera.zoom * 0.5);

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, Math.max(1, size), 0, Math.PI * 2);
        ctx.fillStyle = body.color;

        if (body.isPlanet9) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = body.color;
        }

        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

function drawOrbit(ctx: CanvasRenderingContext2D, body: Partial<Body> & { a: number, e: number, phi: number }, camera: Camera, cx: number, cy: number, color: string, width: number, dashed = false) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dashed) ctx.setLineDash([5, 5]);
    else ctx.setLineDash([]);

    // Iterate theta 0..2PI
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const r = body.a * (1 - body.e * body.e) / (1 + body.e * Math.cos(t));
        const x = r * Math.cos(t + body.phi);
        const y = r * Math.sin(t + body.phi);

        const sx = cx + (x - camera.x) * camera.zoom;
        const sy = cy + (y - camera.y) * camera.zoom;

        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
}

// Mock object for Neptune orbit drawing
const NEPTUNE_ORBIT = () => ({
    a: 30.1,
    e: 0.01,
    phi: 0
});
