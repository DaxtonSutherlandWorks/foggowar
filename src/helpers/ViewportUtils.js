/**
 * This file contains a funciton to create and manage viewport states.
 */

/**
 * Viewport initializer
 */
export function createInitialViewportState()
{
    return {
        zoom: 1,
        cameraX: 0,
        cameraY: 0,

        minZoom: 0.5,
        maxZoom: 4,
        zoomStep: 0.1
    }
}

/**
 * Applies zoom from a viewport state to a canvas stage
 */
export function applyViewportTransform(viewportState, canvasStage)
{
    const zoom = viewportState.zoom;
    const cameraX = viewportState.cameraX;
    const cameraY = viewportState.cameraY;

    canvasStage.style.transform = `translate(${cameraX}px, ${cameraY}px) scale(${zoom})`;

    canvasStage.style.transformOrigin = "top left";
}

/**
 * Convert screen coordinates to world coordinates
 */
export function screenToWorld(screenX, screenY, viewportState)
{
    const x = (screenX - viewportState.cameraX) / viewportState.zoom;
    const y = (screenY - viewportState.cameraY) / viewportState.zoom;

    return {x, y};
}

/**
 * Convert world coordinates to screen coordinates
 */
export function worldToScreen(worldX, worldY, viewportState) {
    return {
        x: worldX * viewportState.zoom + viewportState.cameraX,
        y: worldY * viewportState.zoom + viewportState.cameraY
    };
}

/**
 * Clamps camera positioning to avoid out of bounds displays.
 */
export function clampCamera(viewportState, viewportWidth, viewportHeight, worldWidth, worldHeight)
{
    // Calculate the world's dimensions after applying the current zoom
    const scaledWorldWidth = worldWidth * viewportState.zoom;
    const scaledWorldHeight = worldHeight * viewportState.zoom;

    // Calculate the minimum camera position based on the world's
    // scaled dimensions and the viewport dimensions.
    const minCameraX = Math.min(0, viewportWidth - scaledWorldWidth);
    const minCameraY = Math.min(0, viewportHeight - scaledWorldHeight);

    // Clamp horizontal camera position between the left and right boundaries
    viewportState.cameraX = Math.max(
        minCameraX,
        Math.min(0, viewportState.cameraX)
    );

    // Clamp vertical camera position between the top and bottom boundaries
    viewportState.cameraY = Math.max(
        minCameraY,
        Math.min(0, viewportState.cameraY)
    );
}

/**
 * Returns the pointer's position in world space and screen space
 */
export function getPointerData(event, viewport, viewportState)
{
    const rect = viewport.getBoundingClientRect();

    const screen = {x: event.clientX - rect.left, y: event.clientY - rect.top};

    const world = screenToWorld(event.clientX - rect.left, event.clientY - rect.top, viewportState);

    return {world, screen};
}

/**
 * Calculates the visible world-space rectangle.
 */
export function getVisibleWorldBounds(viewportState, viewportWidth, viewportHeight)
{
    const { cameraX, cameraY, zoom } = viewportState;

    return {
        left: -cameraX / zoom,
        top: -cameraY / zoom,
        right: (viewportWidth - cameraX) / zoom,
        bottom: (viewportHeight - cameraY) / zoom
    };
}