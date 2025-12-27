import type { Camera } from './types';

export function setupInput(canvas: HTMLCanvasElement, camera: Camera) {
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    // Zoom with Wheel
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const zoomIntensity = 0.1;
        // Determine scroll direction
        const delta = Math.sign(e.deltaY) * -1; // scroll up = zoom in

        const newZoom = camera.zoom * (1 + delta * zoomIntensity);

        // Limits
        if (newZoom > 0.1 && newZoom < 50) {
            // Zoom towards mouse position? 
            // For simplicity MVP, just zoom center for now, or world center.
            // Let's implement world-center zoom first for robustness.
            camera.zoom = newZoom;
        }
    }, { passive: false });

    // Pan with Drag
    canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;

        // Pan is just moving the offset (in pixels)
        // Actually, our camera x/y is world coordinates?
        // Let's define camera x,y as world center offset.
        // Screen X = World X * Zoom + CenterX + CameraOffset X ?
        // Or Camera is the center of the view in World Coords.

        // If Camera X/Y is the center point in World coords input:
        // Moving mouse right (dx > 0) means dragging the world right.
        // So the camera moves LEFT.
        camera.x -= dx / camera.zoom;
        camera.y -= dy / camera.zoom;

        lastX = e.clientX;
        lastY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
        canvas.style.cursor = 'grab';
    });

    // Touch support (basic)
    canvas.addEventListener('touchstart', (e) => {
        // e.preventDefault();
        if (e.touches.length === 1) {
            lastX = e.touches[0].clientX;
            lastY = e.touches[0].clientY;
            isDragging = true;
        }
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        // e.preventDefault();
        if (isDragging && e.touches.length === 1) {
            const dx = e.touches[0].clientX - lastX;
            const dy = e.touches[0].clientY - lastY;
            camera.x -= dx / camera.zoom;
            camera.y -= dy / camera.zoom;
            lastX = e.touches[0].clientX;
            lastY = e.touches[0].clientY;
        }
    }, { passive: false });

    window.addEventListener('touchend', () => {
        isDragging = false;
    });
}
