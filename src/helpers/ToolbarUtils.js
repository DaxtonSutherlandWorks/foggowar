import { createBoundingBox, drawEdgeDots, drawLines, drawSolidGeometry, drawStamps, loadStampImg, rebuildLineCanvas, rebuildSolidCanvas, rebuildSolidViewArea, rebuildStampCanvas, recomputeBorders } from "./BrushUtils";
import { drawGridLines } from "./EditorDrawingUtils";

/**
 * Handles a call to undo
 */
export function toolbarUndo(commandManagerRef) 
{
    commandManagerRef.current.undo();
}

/**
 * Handles a call to redo
 */
export function toolbarRedo(commandManagerRef)
{
    commandManagerRef.current.redo();
}

/**
 * Handles a call to save
 */
export function toolbarSave(mapStateRef, document)
{
    //Data prep
    const json = JSON.stringify(mapStateRef.current, null, 2);
    const blob = new Blob([json], {type: "application/json"});

    //Creating a tempory link that is automatically clicked
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "map.fog";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
}

/**
 * Handles importing a map
 */
export function toolbarImport(event, editorContextRef, mapStateRef)
{
    const file = event.target.files[0];

    if (!file)
    {
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => 
    {
        try
        {
            const parsed = JSON.parse(e.target.result);

            validateMapState(parsed);

            mapStateRef.current = parsed;

            rebuildFromState(parsed, editorContextRef);
        }
        catch (err)
        {
            console.error("Invalid file", err);
            alert("Failed to load map file");
        }
    };

    reader.readAsText(file);
}

/**
 * Handles exporting the area containing drawing plus a little padding to a png download.
 */
export async function toolbarPNGExport(document, editorContextRef)
{
    const mapState = editorContextRef.current.mapStateRef.current;
    const { shapes, lines, stamps } = mapState;
    const tileSize = 70;

    // Calculate bounds of all exportable map content.
    const mapBounds = calculateMapBounds(mapState);

    // Nothing's been drawn, abort
    if (mapBounds === null)
    {
        return;
    }

    // Calculating what area we need to capture
    const exportBounds = calculateExportBounds(mapBounds, tileSize);
    const exportWidth = Math.ceil(exportBounds.right - exportBounds.left);
    const exportHeight = Math.ceil(exportBounds.bottom - exportBounds.top);

    // World coordinates -> export-canvas coordinates.
    const applyExportTransform = (context) =>
    {
        context.setTransform(
            1, 0, 0, 1,
            -exportBounds.left,
            -exportBounds.top
        );
    };

    // Here, we create a few canvases. exportCanvas is the canvas we will eventually export as a PNG. solidCanvas and gridCanvas will be overlayed onto exportCanvas before exporting.
    // This is done to prevent overwriting certain canvas elements.

    // Create the final export canvas.
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = exportWidth;
    exportCanvas.height = exportHeight;

    const exportCtx = exportCanvas.getContext("2d");

    // Create a separate solid-area mask canvas.
    const solidCanvas = document.createElement("canvas");
    solidCanvas.width = exportWidth;
    solidCanvas.height = exportHeight;

    const solidCtx = solidCanvas.getContext("2d");

    // Create a separate grid overlay canvas.
    const gridCanvas = document.createElement("canvas");
    gridCanvas.width = exportWidth;
    gridCanvas.height = exportHeight;

    const gridCtx = gridCanvas.getContext("2d");

    // Load stamp images before drawing.
    await Promise.all(
        stamps.map(stamp => loadStampImg(stamp.imagePath))
    );

    // Prepare the solid canvas
    solidCtx.fillStyle = "#fdf8f0ff";
    solidCtx.fillRect(0, 0, exportWidth, exportHeight);

    applyExportTransform(solidCtx);
    drawSolidGeometry(solidCtx, shapes);

    // Detect borders from the mask before adding any grid.
    const solidImage = solidCtx.getImageData(
        0, 0, exportWidth, exportHeight
    );

    const edges = recomputeBorders(solidImage);

    // Prepare the grid canvas
    applyExportTransform(gridCtx);

    const gridBounds = {
        left: exportBounds.left,
        top: exportBounds.top,
        right: exportBounds.right,
        bottom: exportBounds.bottom
    };

    // Fill the region that will eventually have the solid canvas overlayed.
    gridCtx.fillStyle = "#ffebcd";
    gridCtx.fillRect(
        gridBounds.left,
        gridBounds.top,
        gridBounds.right - gridBounds.left,
        gridBounds.bottom - gridBounds.top
    );

    // Draw the shared world-aligned grid.
    drawGridLines(gridCtx, gridBounds, tileSize, 1);

    // Erase the overlay wherever the solid mask is opaque.
    // This leaves the fill and grid visible only in cleared areas.
    gridCtx.save();
    gridCtx.setTransform(1, 0, 0, 1, 0, 0);
    gridCtx.globalCompositeOperation = "destination-out";
    gridCtx.drawImage(solidCanvas, 0, 0);
    gridCtx.restore();

    // Combine the canvases
    // Draw the normal background in canvas coordinates.
    exportCtx.fillStyle = "#fdf8f0ff";
    exportCtx.fillRect(0, 0, exportWidth, exportHeight);

    // Add the masked grid overlay.
    exportCtx.drawImage(gridCanvas, 0, 0);

    // Draw borders in canvas coordinates.
    drawEdgeDots(exportCtx, edges, 3);

    // Return to world coordinates for map geometry.
    applyExportTransform(exportCtx);

    // Add lines and stamps
    drawLines(lines, exportCtx);
    drawStamps(stamps, exportCtx);

    // Export and download the final composite map
    exportCanvas.toBlob((blob) =>
    {
        if (!blob)
        {
            console.error("PNG export failed.");
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "map.png";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Revoke after the download has had a chance to start.
        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }, "image/png");
}

/**
 * Calculates the dimensions of the map based off of every item in the mapState
 */
export function calculateMapBounds(mapState)
{
    const lines = mapState.lines;
    const shapes = mapState.shapes;
    const stamps = mapState.stamps;

    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;

    function includeBounds(x1, y1, x2, y2)
    {
        left = Math.min(left, x1);
        top = Math.min(top, y1);
        right = Math.max(right, x2);
        bottom = Math.max(bottom, y2);
    }

    // Calculate each object's bounds and update the map's bounds as needed.
    for (let line of lines)
    {
        line.type = "line"
        let lineBox = createBoundingBox(line);

        includeBounds(
            lineBox.x,
            lineBox.y,
            lineBox.x + lineBox.width,
            lineBox.y + lineBox.height
        );
    }

    for (const shape of shapes)
    {
        switch (shape.type)
        {
            case "rectangle":
                
                includeBounds(
                    shape.x,
                    shape.y,
                    shape.x + shape.width,
                    shape.y + shape.height
                );
                
                break;

            case "circle":

                let circBox = createBoundingBox(shape);

                includeBounds(
                    circBox.x,
                    circBox.y,
                    circBox.x + circBox.width,
                    circBox.y + circBox.height
                );

                break;

            case "polygon":

                let polyBox = createBoundingBox(shape);

                includeBounds(
                    polyBox.x,
                    polyBox.y,
                    polyBox.x + polyBox.width,
                    polyBox.y + polyBox.height
                );

                break;
        }
    }

    for (const stamp of stamps)
    {
        includeBounds(
            stamp.x,
            stamp.y,
            stamp.x + stamp.width,
            stamp.y + stamp.height
        );
    }

    if (left === Infinity)
    {
        return null; // No exportable objects
    }

    return { left, top, right, bottom };
}

/**
 * Expands map bounds by one tile on each side,
 * then aligns the result to the world grid.
 */
export function calculateExportBounds(bounds, tileSize)
{
    return {
        left: Math.floor((bounds.left - tileSize) / tileSize) * tileSize,
        top: Math.floor((bounds.top - tileSize) / tileSize) * tileSize,
        right: Math.ceil((bounds.right + tileSize) / tileSize) * tileSize,
        bottom: Math.ceil((bounds.bottom + tileSize) / tileSize) * tileSize
    };
}

/**
 * Rebuilds the editor
 */
const rebuildFromState = (state, editorContextRef) =>
{
    rebuildSolidViewArea(editorContextRef.current);
    rebuildLineCanvas(editorContextRef.current);
    rebuildStampCanvas(editorContextRef.current);
}

/**
 * Checks for basic map traits
 */
const validateMapState = (data) => 
{
    if (!data.version)
    {
        throw new Error("Missing version");
    }
    
    if (!data.shapes)
    {
        throw new Error("Invalid shapes");
    }
}

/*******************************************************************************
 * Resizing Helpers
 *******************************************************************************/

/**
 * Canvas resizer helper
 */
export function resizeCanvas(canvas, width, height) {
    canvas.width = width;
    canvas.height = height;
}

/**
 * Updates the position of every shape, line, and stamp to account for shifting world origin through resizing.
 */
export function shiftGeometry(mapStateRef, dx, dy)
{
    const mapState = mapStateRef.current;

    for (let shape of mapState.shapes)
    {
        translateShape(shape, dx, dy);
    }

    for (let line of mapState.lines)
    {
        translateLine(line, dx, dy);
    }

    for (let stamp of mapState.stamps)
    {
        translateStamp(stamp, dx, dy);
    }
}

/**
 * Shifts the points of a shape based on type and given distance
 */
const translateShape = (shape, dx, dy) =>
{
    switch(shape.type)
    {
        case "rectangle":
            shape.x += dx;
            shape.y += dy;
            break;

        case "circle":
            shape.x += dx;
            shape.y += dy;
            break;

        case "polygon":
            shape.points.forEach(p => {
                p.x += dx;
                p.y += dy;
            });
            break;

        default:
            break;
    }
}

/**
 * Shifts the points of lines based on distance.
 */
const translateLine = (line, dx, dy) =>
{
    line.x1 += dx;
    line.x2 += dx;
    line.y1 += dy;
    line.y2 += dy;
}

/**
 * Shifts the origin of a stamp based on distance
 */
const translateStamp = (stamp, dx, dy) =>
{
    stamp.x += dx;
    stamp.y += dy;
}