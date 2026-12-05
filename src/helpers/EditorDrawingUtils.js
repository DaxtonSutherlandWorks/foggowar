import { rebuildSolidViewArea } from "./BrushUtils";
import { getVisibleWorldBounds } from "./ViewportUtils";

/**
 * Draws all the initial visual guides in the editor. This includes:
 * -Background color
 * -Solid mask
 * -Grid
 * -Guide dots
 */
export function drawInitialVisuals (editorContextRef, tileSize) {

    //Sets up the solid canvas
    drawViewportSolid(editorContextRef);

    //Sets up the grid canvas
    drawViewportGrid(editorContextRef, tileSize);
    
    //Draws the dots and grid
    drawGuideDots(editorContextRef);
}

/**
 * Draws the grid in the visible part of the viewport
 */
export function drawViewportGrid(editorContextRef, tileSize)
{
    const {
        gridContextRef,
        viewportStateRef,
        viewportRef
    } = editorContextRef.current;

    const gridContext = gridContextRef.current;
    const viewportWidth = viewportRef.current.clientWidth;
    const viewportHeight = viewportRef.current.clientHeight;

    const { zoom, cameraX, cameraY } = viewportStateRef.current;

    // Clear in viewport/canvas coordinates.
    gridContext.setTransform(1, 0, 0, 1, 0, 0);
    gridContext.clearRect(0, 0, viewportWidth, viewportHeight);

    // Switch to world coordinates.
    gridContext.setTransform(zoom, 0, 0, zoom, cameraX, cameraY);

    const bounds = getVisibleWorldBounds(
        viewportStateRef.current,
        viewportWidth,
        viewportHeight
    );

    // Background coloration.
    gridContext.fillStyle = "#ffebcd";
    gridContext.fillRect(
        bounds.left,
        bounds.top,
        bounds.right - bounds.left,
        bounds.bottom - bounds.top
    );

    // Shared world-space grid drawing.
    drawGridLines(gridContext, bounds, tileSize, 1 / zoom);
}

/**
 * Draws grid lines across a region expressed in world coordinates.
 * The caller is responsible for applying the appropriate canvas transform.
 */
export function drawGridLines(context, bounds, tileSize, lineWidth = 1)
{
    // Find the first grid line at or before the bounds.
    const startX = Math.floor(bounds.left / tileSize) * tileSize;
    const startY = Math.floor(bounds.top / tileSize) * tileSize;

    context.save();

    context.beginPath();
    context.strokeStyle = "#7a7a7a";
    context.lineWidth = lineWidth;

    // Vertical grid lines.
    for (let x = startX; x <= bounds.right; x += tileSize)
    {
        context.moveTo(x, bounds.top);
        context.lineTo(x, bounds.bottom);
    }

    // Horizontal grid lines.
    for (let y = startY; y <= bounds.bottom; y += tileSize)
    {
        context.moveTo(bounds.left, y);
        context.lineTo(bounds.right, y);
    }

    context.stroke();
    context.restore();
}

/**
 * Draws the visible portion of the solid canvas.
 */
export function drawViewportSolid(editorContextRef)
{
    const { solidContextRef, viewportStateRef, viewportRef } = editorContextRef.current;

    const viewportWidth = viewportRef.current.clientWidth;
    const viewportHeight = viewportRef.current.clientHeight;
    const { zoom, cameraX, cameraY } = viewportStateRef.current;

    const context = solidContextRef.current;

    // Reset to screen coordinates.
    context.setTransform(1, 0, 0, 1, 0, 0);

    // Clear and fill the entire viewport.
    context.clearRect(0, 0, viewportWidth, viewportHeight);
    context.fillStyle = "#fdf8f0ff";
    context.fillRect(0, 0, viewportWidth, viewportHeight);

    // Switch to world coordinates for drawing geometry.
    context.setTransform(zoom, 0, 0, zoom, cameraX, cameraY);

    // Draw the visible solid/cleared geometry.
    rebuildSolidViewArea(editorContextRef.current);

}


/**
 * Draws static guide dots within the viewport.
 */
export function drawGuideDots(editorContextRef)
{
    const { dotContextRef, mapStateRef, viewportStateRef, viewportRef, guideRadiusRef } = editorContextRef.current;

    const context = dotContextRef.current;
    const tileSize = mapStateRef.current.metadata.tileSize;

    const { zoom, cameraX, cameraY } = viewportStateRef.current;
    const { clientWidth: width, clientHeight: height } = viewportRef.current;

    // Clear the viewport-sized dot canvas in screen coordinates.
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);

    // Apply the camera transform to draw dots in world coordinates.
    context.setTransform(zoom, 0, 0, zoom, cameraX, cameraY);

    // Determine which part of the world is visible.
    const left = -cameraX / zoom;
    const top = -cameraY / zoom;
    const right = (width - cameraX) / zoom;
    const bottom = (height - cameraY) / zoom;

    // Start at the first grid coordinate at or before the visible bounds.
    const startX = Math.floor(left / tileSize);
    const startY = Math.floor(top / tileSize);
    const endX = Math.ceil(right / tileSize);
    const endY = Math.ceil(bottom / tileSize);

    for (let i = startX; i <= endX; i++)
    {
        for (let j = startY; j <= endY; j++)
        {
            const x = i * tileSize;
            const y = j * tileSize;

            // Grid corner.
            drawDot(dotContextRef, x, y, guideRadiusRef.current);

            // Horizontal edge midpoint.
            drawDot(
                dotContextRef,
                x + tileSize / 2,
                y,
                guideRadiusRef.current
            );

            // Vertical edge midpoint.
            drawDot(
                dotContextRef,
                x,
                y + tileSize / 2,
                guideRadiusRef.current
            );

            // Tile center.
            drawDot(
                dotContextRef,
                x + tileSize / 2,
                y + tileSize / 2,
                guideRadiusRef.current
            );
        }
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
}

/**
 * Draws a dot with given params
 */
export function drawDot(context, x, y, r)
{
    context.current.fillStyle = "black"
    context.current.beginPath();
    context.current.arc(x, y, r, 0, Math.PI * 2);
    context.current.fill();
}

/**
 * Draws a larger dot over a guide dot to denote which dot is closest to the cursor
 */
export function drawHoverGuide(context, dot, deleteMode, guideHoverRadiusRef)
{
    //Aborts if somehow no dot was provided
    if (!dot) return;

    if (deleteMode)
    {
        context.current.fillStyle = "red";
    }

    else
    {
        context.current.fillStyle = "#000000ff";
    }
    
    //Draws the new guide dot
    context.current.beginPath();
    context.current.arc(dot.x, dot.y, guideHoverRadiusRef.current, 0, Math.PI * 2);
    context.current.fill();
}

/**
 * Clears the most recently used chunk of the overlay
 */
export function clearPreviousOverlayChunk(context, boundingBox)
{
    context.clearRect(boundingBox.x, boundingBox.y, boundingBox.width, boundingBox.height);
}