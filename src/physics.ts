import type { Body, SimulationConfig } from './types';

const NEPTUNE_A = 30.1; // AU
const PLANET9_A = 400;  // AU (Toy model)
const ORBIT_COLORS = ['#aaccff', '#ccccff', '#ffffff'];

export function calculatePosition(body: Body) {
    const r = body.a * (1 - body.e * body.e) / (1 + body.e * Math.cos(body.theta));
    body.x = r * Math.cos(body.theta + body.phi);
    body.y = r * Math.sin(body.theta + body.phi);
}

// Normalize angle to -PI..PI (good for finding shortest path)
function angleWrap(angle: number): number {
    return Math.atan2(Math.sin(angle), Math.cos(angle));
}



export function generateBodies(count: number): Body[] {
    const bodies: Body[] = [];

    // 1. Neptune Reference
    bodies.push({
        id: -1,
        a: NEPTUNE_A,
        e: 0.01, // Almost circular
        phi: 0,
        omega: 0.005, // Relatively fast
        theta: Math.random() * Math.PI * 2,
        x: 0, y: 0,
        color: '#4b70dd',
        size: 4,
    });

    // 2. Planet 9
    bodies.push({
        id: -2,
        a: PLANET9_A,
        e: 0.6,
        phi: Math.PI + 0.5, // Distinct orientation
        omega: 0.0002, // Very slow
        theta: Math.random() * Math.PI * 2,
        x: 0, y: 0,
        color: '#ffaa66',
        size: 6,
        isPlanet9: true,
    });

    // 3. TNO Swarm
    for (let i = 0; i < count; i++) {
        // Distribute 'a' between 100 and 500 AU
        const a = 150 + Math.random() * 350;
        // 'e' between 0.3 and 0.8
        const e = 0.3 + Math.random() * 0.5;

        // Orbital period T ~ a^1.5. Mean motion n ~ 1/T
        // Toy physics: just make distant things slower
        const omega = 5.0 / Math.pow(a, 1.5);

        bodies.push({
            id: i,
            a: a,
            e: e,
            phi: Math.random() * Math.PI * 2, // Random initial orientation
            omega: omega,
            theta: Math.random() * Math.PI * 2,
            x: 0, y: 0,
            color: ORBIT_COLORS[Math.floor(Math.random() * ORBIT_COLORS.length)],
            size: 1 + Math.random(), // 1 to 2px mainly
        });
    }

    // Initial calculation
    bodies.forEach(calculatePosition);

    return bodies;
}

export function updateBodies(bodies: Body[], config: SimulationConfig, dt: number) {
    const { timeSpeed, influenceStrength, phiTarget, noiseStrength } = config;

    for (const body of bodies) {
        // 1. Keplerian Motion (advance anomaly)
        body.theta += body.omega * dt * timeSpeed;

        // 2. Toy Physics: Influence on 'phi' (Longitude of Perihelion)
        // Only apply to TNOs (id >= 0)
        if (body.id >= 0 && influenceStrength > 0) {
            // Calculate difference to target angle
            const diff = angleWrap(phiTarget - body.phi);

            // Nudge phi towards target. 
            // Factor derived from eccentricity to make high-e bodies perhaps more susceptible? 
            // Or specific to distance. Let's keep it simple.
            // kAlign is proportional to influenceStrength
            const kAlign = influenceStrength * 0.05;

            // Apply nudge
            body.phi += diff * kAlign * dt;
        }

        // 3. Noise (Diffusion)
        if (body.id >= 0 && noiseStrength > 0) {
            const noise = (Math.random() - 0.5) * 2; // -1 to 1
            body.phi += noise * noiseStrength * 0.1 * dt;
        }

        // Wrap theta (optional, prevents overflow but cos/sin handle it fine)
        if (body.theta > Math.PI * 2) body.theta -= Math.PI * 2;
        if (body.phi > Math.PI * 2) body.phi -= Math.PI * 2;
        if (body.phi < -Math.PI * 2) body.phi += Math.PI * 2;

        // Recalculate Cartesian position
        calculatePosition(body);
    }
}

export function calculateClusteringMetric(bodies: Body[]): number {
    // Rayleigh Z test or simple vector sum length
    // R = (1/N) * | sum( unit_vector(phi_i) ) |
    let sumX = 0;
    let sumY = 0;
    let count = 0;

    for (const b of bodies) {
        if (b.id >= 0) { // Only TNOs
            sumX += Math.cos(b.phi);
            sumY += Math.sin(b.phi);
            count++;
        }
    }

    if (count === 0) return 0;
    const R = Math.sqrt(sumX * sumX + sumY * sumY) / count;
    return R;
}
