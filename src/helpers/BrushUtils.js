    
/** *************************************************************************
 * 
 * General Utils
 * 
 * **************************************************************************/

import { stampsIntersect } from "./StampUtils";
import { getVisibleWorldBounds } from "./ViewportUtils";

const stampImageCache = new Map();

/**
 * Creates a bounding box for a given shape object
 */
export const createBoundingBox = (shape) =>
{
    let box = {};
    let padding = 2;

    switch (shape.type)
    {
        case "line":
            
            box =
            {
                x: Math.min(shape.x1, shape.x2) - padding,
                y: Math.min(shape.y1, shape.y2) - padding,
                width: Math.abs(shape.x2 - shape.x1) + padding * 2,
                height: Math.abs(shape.y2 - shape.y1) + padding * 2,
                padding
            }
            break;

        case "rectangle":

            box =
            {
                x: Math.floor(Math.max(shape.x - padding, 0)), //accounts for deci and negatives
                y: Math.floor(Math.max(shape.y - padding, 0)),
                width: Math.ceil(shape.width + (padding * 2)),
                height: Math.ceil(shape.height + (padding * 2)),
                padding
            }
            break;

        case "circle":
            
            box =
            {
                x: Math.floor(shape.x - shape.r - padding),
                y: Math.floor(shape.y - shape.r - padding),
                width: Math.ceil((shape.r + padding) * 2),
                height: Math.ceil((shape.r + padding) * 2),
                padding
            }
            break;

        case "polygon":

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        for (const p of shape.points) 
        {
            if (p.x < minX) minX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.x > maxX) maxX = p.x;
            if (p.y > maxY) maxY = p.y;
        }
            
            box = 
            {
                x: minX - padding,
                y: minY - padding,
                width: (maxX - minX) + padding * 2,
                height: (maxY - minY) + padding * 2,
                padding
            }
            break;


        default:
            break;
    }

    return box;

}

/**
 * Goes through an array of edges and draws a dot on each one.
 */
export const drawEdgeDots = (context, edges, brushSize) => 
{
    context.save();
    context.fillStyle = "#000000";

    for (const point of edges)
    {
        context.fillRect(point.x, point.y, brushSize, brushSize);
    }

    context.restore();
}

/**
 * Finds the closest line to a given point within a defined tolerance distance.
 */
export const findLineAtGuidePoint = (px, py, linesRef, tolerance) =>
{
    const lines = linesRef;

    let closest = null;
    let bestDist = Infinity;

    //Checks each drawn line to find the closest
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i];

        const dist = pointToSegmentDistance(
            px,
            py,
            line.x1,
            line.y1,
            line.x2,
            line.y2
        );

        if (dist <= tolerance && dist < bestDist) {
            closest = line;
            bestDist = dist;
        }
    }

    return closest;
}

/**
 * Checks if a square of a given width and heigh is clear, with the guide point given being the top left.
 */
export const isSquareCleared = (context, guideX, guideY, squareWidth, squareHeight) =>
{
    //Checks that the area does not extend past the canvas
    if (guideX < 0 || guideY < 0 || guideX + squareWidth > context.canvas.width || guideY + squareHeight > context.canvas.height)
    {
        return false;
    }

    const img = context.getImageData(guideX, guideY, squareWidth, squareHeight).data;

    //Loops through the returned array, checking the alpha value of each pixel.
    for (let i = 3; i < img.length; i += 4) 
    {
        if (img[i] !== 0) 
        {
            return false;
        }
    }

    return true;
    
}

/**
 * Calculates the nearest guide dot to the coords.
 */
export const nearestGuidePoint = (x, y, tileSize, snapDistance) =>
{
    //Locates nearest grid intersection, only points a half tile within it and itself are possible fits.
    const gx = Math.round(x / tileSize) * tileSize;
    const gy = Math.round(y / tileSize) * tileSize;

    const candidates = [
        //Intersection
        { x: gx, y: gy},

        //Horizontal midpoints
        { x: gx + (tileSize / 2), y: gy},
        { x: gx - (tileSize / 2), y: gy},

        //Vertical midpoints
        { x: gx, y: gy + (tileSize / 2)},
        { x: gx, y: gy - (tileSize / 2)},

        //Tile midpoints
        {x: gx + (tileSize / 2), y: gy + (tileSize / 2)},
        {x: gx - (tileSize / 2), y: gy + (tileSize / 2)},
        {x: gx + (tileSize / 2), y: gy - (tileSize / 2)},
        {x: gx - (tileSize / 2), y: gy - (tileSize / 2)},
    ];

    let closest = null;
    let smallestDist = Infinity;

    //Loops through possible candidates to find the closest.
    for (const point of candidates)
    {
        const dx = point.x - x;
        const dy = point.y - y;

        //Gets distance from current candidate
        const dist = Math.hypot(dx, dy);

        //Updates tracking values
        if (dist < smallestDist)
        {
            smallestDist = dist;
            closest = point;
        }
    }

    //Returns the closest point if the cursor is within snapping range
    return smallestDist <= snapDistance ? closest : null;
}

/**
 * Calculates distance from a given point to a line segment
 */
export const pointToSegmentDistance = (px, py, x1, y1, x2, y2) =>
{
    //Calculates distance vectors
    const dx = x2 - x1;
    const dy = y2 - y1;

    //Checks if line is just a point to avoid dividing by zero later.
    if (dx === 0 && dy === 0)
    {
        return Math.hypot(px -x1, py - y1);
    }

    //This calculates the position along the line by calculating the vectors
    //from the start to the click, then normalizing by line length, then clamps to the nearest segment endpoint if needed.
    const t = Math.max(
        0,
        Math.min(
                    1,
                    ((px - x1) * dx + (py - y1) * dy) /
                    (dx * dx + dy * dy)
                )
    );

    //Computes nearest point on this segment
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;

    //Returns the distance of the click to the nearest point on the line.
    return Math.hypot(px - cx, py - cy);
}

/**
 * Scans the solid canvas image and returns all border edge pixels.
 * Border pixels are solid pixels that touch at least one clear neighbor.
 */
export const recomputeBorders = (image) => 
{

    const { data, width: w, height: h } = image;
    const edges = [];

    // Ignore outermost pixels to avoid bounds checks
    for (let y = 1; y < h - 1; y++)
    {
        for (let x = 1; x < w - 1; x++)
        {
            // Alpha index for this pixel
            const i = (y * w + x) * 4 + 3;

            // Skip clear pixels — no need to check since borders are on solid pixels
            if (data[i] === 0) continue;

            // Alpha indices of 4-connected neighbors
            const neighbors = [
                i - 4,         // left
                i + 4,         // right
                i - w * 4,     // up
                i + w * 4      // down
            ];

            // If any neighbor is clear, this pixel is a border
            const touchesClear = neighbors.some(n => data[n] === 0);

            if (touchesClear)
            {
                edges.push({ x, y });
            }
        }
    }

    return edges;
}

/**
 * Checks if a given point falls within a boundingBox
 */
export const withinBox = (x, y, boundingBox) =>
{
    return (
            boundingBox.x <= x && x <= boundingBox.x + boundingBox.width &&
            boundingBox.y <= y && y <= boundingBox.y + boundingBox.height
            );
}

/** *************************************************************************
 * 
 * Clearing Utils
 * 
 * **************************************************************************/

/**
 * Clears or fills a circle from the solid canvas
 */
export const clearCircle = (solidContext, shape) =>
{
    solidContext.save();

    if (shape.operation === "subtract")
    {
        solidContext.fillStyle = "#fdf8f0ff";
    }
    else
    {
        //This line means that now wherever we draw, it will remove whatever was already there
        solidContext.globalCompositeOperation = "destination-out";
    }

    //Clears the circle from the solid canvas by filling it with transparency
    solidContext.beginPath();
    solidContext.arc(shape.x, shape.y, shape.r, 0, Math.PI * 2);
    solidContext.fill();

    solidContext.restore();

}

/**
 * Clears or fills a polygon from the solid canvas
 */
export const clearPolygon = (solidContext, shape) =>
{
    solidContext.save();

    if (shape.operation === "subtract")
    {
        solidContext.fillStyle = "#fdf8f0ff";
    }
    else
    {
        //This line means that now wherever we draw, it will remove whatever was already there
        solidContext.globalCompositeOperation = "destination-out";
    }

    const paintPoints = shape.points;

    //Clears the polygon from the solid canvas by filling it with transparency
    solidContext.beginPath();
    solidContext.moveTo(paintPoints[0].x, paintPoints[0].y)

    for (let i = 1; i < paintPoints.length; i++)
    {
        solidContext.lineTo(paintPoints[i].x, paintPoints[i].y);
    }

    solidContext.closePath();
    solidContext.fill();

    solidContext.restore();
}

/**
 * Clears or fills a rectangle from the solid canvas
 */
export const clearRectangle = (solidContext, shape) =>
{
    solidContext.save();

    if (shape.operation === "subtract")
    {
        solidContext.fillStyle = "#fdf8f0ff";
    }
    else
    {
        //This line means that now wherever we draw, it will remove whatever was already there
        solidContext.globalCompositeOperation = "destination-out";
    }

    //Clears the rectangle from the solid canvas by filling it with transparency
    solidContext.fillRect(shape.x, shape.y, shape.width, shape.height);

    solidContext.restore();
}

/** *************************************************************************
 * 
 * Canvas Updaters
 * 
 * **************************************************************************/

/**
 * Updates the line canvas, drawing the newest line or all lines if needed.
 */
export const updateLines = (editorContext, fullRedraw) =>
{
    const canvasLines = editorContext.mapStateRef.current.lines;
    const lineContext = editorContext.lineContextRef.current;

    lineContext.save();

    if (!fullRedraw)
    {
        //Gets newest line
        const line = canvasLines[canvasLines.length - 1]

        drawLines([line], lineContext);
    }

    else
    {
        rebuildLineCanvas(editorContext);
    } 

    lineContext.restore();
}

/**
 * Updates the stamp canvas, drawing the newest stamp or all stamps if needed.
 */
export const updateStamps = (editorContext, fullRedraw) =>
{
    const canvasStamps = editorContext.mapStateRef.current.stamps;
    const stampContext = editorContext.stampContextRef.current;

    if (!fullRedraw)
    {
        //Gets newest stamp
        const stamp = canvasStamps[canvasStamps.length - 1]

        drawStamps([stamp], stampContext);
        
    }

    else
    {
        rebuildStampCanvas(editorContext);
    } 
}

/**
 * Rerenders the solid canvas from scratch by iterating through the list of shapes.
 * 
 * TODO: Old architecture, retire
 */
export const rebuildSolidCanvas = (editorContext) =>
{

    const solidContext = editorContext.solidContextRef.current;
    const borderContext = editorContext.borderContextRef.current;
    const shapes = editorContext.mapStateRef.current.shapes;
    const canvasWidth = editorContext.solidCanvasRef.current.width;
    const canvasHeight = editorContext.solidCanvasRef.current.height;

    solidContext.clearRect(0, 0, canvasWidth, canvasHeight);

    solidContext.fillStyle = "#fdf8f0ff";
    solidContext.fillRect(0, 0, canvasWidth, canvasHeight);

    for (const shape of shapes)
    {
        drawShape(solidContext, shape);
    }

    const imageData = solidContext.getImageData(0, 0, canvasWidth, canvasHeight);

    const canvasBox = {x: 0, y: 0, width: canvasWidth, height: canvasHeight, padding: 0};

    //Clears old borders
    borderContext.clearRect(0, 0, canvasWidth, canvasHeight);

    const edges = recomputeBorders(imageData);

    drawEdgeDots(borderContext, edges, 3);

}

/**
 * This completley resets the portion of the solid canvas visable in the viewport, then draws each shape that intersects with it along with their borders.
 */
export const rebuildSolidViewArea = (editorContext) =>
{
    const solidContext = editorContext.solidContextRef.current;
    const borderContext = editorContext.borderContextRef.current;
    const shapes = editorContext.mapStateRef.current.shapes;
    const canvasWidth = editorContext.solidCanvasRef.current.width;
    const canvasHeight = editorContext.solidCanvasRef.current.height;
    const { viewportStateRef, viewportRef } = editorContext;
    const viewportWidth = viewportRef.current.clientWidth;
    const viewportHeight = viewportRef.current.clientHeight;

    //Undoes zoom and pan to draw background
    solidContext.setTransform(1, 0, 0, 1, 0, 0);

    //Rebuilds solid background
    solidContext.fillStyle = "#fdf8f0ff";
    solidContext.fillRect(0, 0, canvasWidth, canvasHeight);

    //Accounts for current zoom and pan
    const { zoom, cameraX, cameraY } = viewportStateRef.current;
    solidContext.setTransform(zoom, 0, 0, zoom, cameraX, cameraY);

    //Gets a list of all shapes that intersect with the viewport
    const visibleShapes = shapes.filter(shape =>
        isShapeInViewport(
            shape,
            viewportStateRef.current,
            viewportWidth,
            viewportHeight
        )
    );

    //Clears out the background to represent shapes
    drawSolidGeometry(solidContext, visibleShapes);

    //Clears old borders
    borderContext.clearRect(0, 0, viewportWidth, viewportHeight);
    
    //Captures the canvas' image data
    const imageData = solidContext.getImageData(0, 0, canvasWidth, canvasHeight);

    //Uses image data to calculate where borders should go
    const edges = recomputeBorders(imageData);

    //Draws the borders
    drawEdgeDots(borderContext, edges, 3);
}

/**
 * Checks if a shape intersects the viewport
 */
export function isShapeInViewport(shape, viewportState, viewportWidth, viewportHeight)
{
    const box = createBoundingBox(shape);

    // Calculate viewport bounds in world coordinates.
    const bounds = getVisibleWorldBounds(viewportState, viewportWidth, viewportHeight);

    // Return true if the bounding box overlaps with the viewport.
    return (
        box.x < bounds.right &&
        box.width + box.x > bounds.left &&
        box.y < bounds.bottom &&
        box.height + box.y > bounds.top
    );
}

/**
 * Draws borders for just one shape
 */
export const drawShapeBorders = (editorContext, shape) =>
{
    const box = createBoundingBox(shape);

    const imageData = editorContext.solidContext.current.getImageData(box.x, box.y, box.width, box.height);

    const edges = recomputeBorders(imageData);

    drawEdgeDots(editorContext.borderContext.current, edges, 3);
}

/**
 * Rebuilds a portion of the canvas affected by the given shape
 */
export const rebuildShapeArea = (editorContext, shape) =>
{
    const solidContext = editorContext.solidContextRef.current;
    const borderContext = editorContext.borderContextRef.current;
    const box = createBoundingBox(shape);

    drawShape(solidContext, shape);

    const imageData = solidContext.getImageData(box.x, box.y, box.width, box.height);

    const edges = recomputeBorders(imageData);

    drawEdgeDots(borderContext, edges, 3);
}

/**
 * Draws a shape
 */
export const drawShape = (solidContext, shape) =>
{
    switch (shape.type)
    {
        case "rectangle":
            clearRectangle(solidContext, shape);
            break;

        case "circle":
            clearCircle(solidContext, shape);
            break;

        case "polygon":
            clearPolygon(solidContext, shape);
            break;

        default:
            break;
    }
}

/**
 * Applies all map shape operations to a supplied context.
 */
export const drawSolidGeometry = (solidContext, shapes) =>
{
    for (const shape of shapes)
    {
        drawShape(solidContext, shape);
    }
};

/**
 * Clears and rebuilds the line canvas
 */
export const rebuildLineCanvas = (editorContext) =>
{
    const { lineCanvasRef, lineContextRef, mapStateRef, viewportStateRef, viewportRef } = editorContext;

    const canvas = lineCanvasRef.current;
    const context = lineContextRef.current;

    const viewportWidth = viewportRef.current.clientWidth;
    const viewportHeight = viewportRef.current.clientHeight;

    // Reset to screen coordinates and clear the viewport.
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Apply the camera transform.
    const { zoom, cameraX, cameraY } = viewportStateRef.current;
    context.setTransform(zoom, 0, 0, zoom, cameraX, cameraY);

    const visibleBounds = getVisibleWorldBounds(viewportStateRef.current, viewportWidth, viewportHeight);

    // Draw lines using their world coordinates.
    drawLines(mapStateRef.current.lines, context, visibleBounds);
}

/**
 * Draws lines onto a supplied canvas context.
 *
 * If bounds are provided, only lines overlapping those bounds
 * are drawn. If omitted, every line is drawn.
 */
export const drawLines = (lines, lineContext, bounds = null) =>
{
    lineContext.save();

    lineContext.strokeStyle = "black";
    lineContext.lineWidth = 3;

    for (const line of lines)
    {
        //If bounds are provided, checks if line intersects them and should be drawn
        if (bounds && !isLineInBounds(line, bounds))
        {
            continue;
        }

        lineContext.beginPath();
        lineContext.moveTo(line.x1, line.y1);
        lineContext.lineTo(line.x2, line.y2);
        lineContext.stroke();
    }

    lineContext.restore();
};



/**
 * Returns true if a line's bounding box overlaps a world-space rectangle.
 */
export const isLineInBounds = (line, bounds) =>
{
    const left = Math.min(line.x1, line.x2);
    const right = Math.max(line.x1, line.x2);
    const top = Math.min(line.y1, line.y2);
    const bottom = Math.max(line.y1, line.y2);

    return (
        left <= bounds.right &&
        right >= bounds.left &&
        top <= bounds.bottom &&
        bottom >= bounds.top
    );
};

/**
 * Returns true if a line overlaps the visible viewport.
 */
export const isLineInViewport = (line, viewportState, viewportWidth, viewportHeight) =>
{
    const bounds = getVisibleWorldBounds(
        viewportState,
        viewportWidth,
        viewportHeight
    );

    return isLineInBounds(line, bounds);
};


/**
 * Clears the area of a given stamp, then redraws everything but that stamp within it.
 * Used for stamp editing to account for stamps existing under an edited stamp, otherwise there would be a big hole in the map during editing.
 */
export const rebuildSelectedStampArea = (editorContextRef, stamp) =>
{
    const stampContext = editorContextRef.current.stampContextRef.current;
    const canvasStamps = editorContextRef.current.mapStateRef.current.stamps;

    //Set up area values
    const x = stamp.x;
    const y = stamp.y;
    const width = stamp.width;
    const height = stamp.height;

    //Clear area
    stampContext.clearRect(x, y, width, height);

    //Gets only stamps that are not the selected stamp, but share some area with the stamp
    const redrawStamps = canvasStamps.filter(s => s.id !== stamp.id && stampsIntersect(stamp, s));

    //Redraw area excluding stamp
    drawStamps(redrawStamps, stampContext);

}

/**
 * Clears and rebuilds the stamp canvas
 */
export const rebuildStampCanvas = (editorContext) =>
{
    const stampContext = editorContext.stampContextRef.current;
    const stamps = editorContext.mapStateRef.current.stamps;
    const { viewportStateRef, viewportRef } = editorContext;
    const viewportWidth = viewportRef.current.clientWidth;
    const viewportHeight = viewportRef.current.clientHeight;

    stampContext.setTransform(1, 0, 0, 1, 0, 0);
    stampContext.clearRect(0, 0, viewportWidth, viewportHeight);

    const { zoom, cameraX, cameraY } = viewportStateRef.current;
    stampContext.setTransform(zoom, 0, 0, zoom, cameraX, cameraY);

    const visibleStamps = stamps.filter(stamp =>
        isShapeInViewport(
            {type: "rectangle", x: stamp.x, y: stamp.y, width: stamp.width, height: stamp.height},
            viewportStateRef.current,
            viewportWidth,
            viewportHeight
        )
    );

    drawStamps(visibleStamps, stampContext);

    //This will catch if any stamp images were not loaded in time for drawing, and trigger a rerender.
    for (const stamp of visibleStamps)
    {
        const img = createStampImg(stamp.imagePath);

        if (!img.complete)
        {
            img.onload = () => rebuildStampCanvas(editorContext);
        }
    }
}

/**
 * Draws all the stamps in a given list
 */
export const drawStamps = (stamps, stampContext) =>
{
    for (const stamp of stamps)
    {
        const stampImage = createStampImg(stamp.imagePath);

        if (stampImage.complete && stampImage.naturalWidth > 0)
        {
            stampContext.drawImage(
                stampImage,
                stamp.x,
                stamp.y,
                stamp.width,
                stamp.height
            );
        }
    }
};

/**
 * Retrieves a cached stamp image or creates it.
 */
export const createStampImg = (path) =>
{
    if (stampImageCache.has(path))
    {
        return stampImageCache.get(path);
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = path;

    stampImageCache.set(path, img);

    return img;
};

/**
 * Resolves when a stamp image is loaded.
 */
export const loadStampImg = (path) =>
{
    //Initiates the image loading
    const img = createStampImg(path);

    //Returns if image is ready
    if (img.complete && img.naturalWidth > 0)
    {
        return Promise.resolve(img);
    }

    //Otherwise, returns this promise
    return new Promise((resolve, reject) =>
    {
        img.addEventListener("load", () => resolve(img), { once: true });
        img.addEventListener(
            "error",
            () => reject(new Error(`Failed to load stamp image: ${path}`)),
            { once: true }
        );
    });
};