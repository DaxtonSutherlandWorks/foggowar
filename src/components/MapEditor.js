import { useEffect, useRef, useState } from "react";
import "../styles/MapEditor.css"
import {CommandManager} from "../classes/CommandManager"
import { nearestGuidePoint, rebuildLineCanvas, rebuildStampCanvas} from "../helpers/BrushUtils";
import { createInitialMapState} from "../helpers/MapState";
import { createInitialViewportState, getPointerData } from "../helpers/ViewportUtils";
import { linePointerDown, linePointerMove } from "../helpers/LineUtils";
import { rectanglePointerDown, rectanglePointerMove } from "../helpers/RectUtils";
import { circlePointerDown, circlePointerMove } from "../helpers/CircleUtils";
import { polygonPointerDown, polygonPointerMove } from "../helpers/PolygonUtils";
import { stampPointerDown, stampPointerMove, stampPointerUp } from "../helpers/StampUtils";
import { panPointerDown, panPointerMove, panPointerUp, zoomPointerWheel } from "../helpers/PanZoomUtils";
import { resizeCanvas } from "../helpers/ToolbarUtils";
import MapEditorToolBar from "./MapEditorToolBar";
import { drawGuideDots, drawHoverGuide, drawInitialVisuals, drawViewportGrid, drawViewportSolid } from "../helpers/EditorDrawingUtils"; 

//TODO: Some bugs with stamp selection and panning combined. Stamps may be getting missaligned on moving them. Hard to replicate, happens when they are too far left? Suspect a coordinate missmatch... Happens if you draw to far left too.
//TODO: Middle panning while drawing a polygon breaks drawing
//TODO: Squares pop out when exiting stage right

//Set up as class in order to access React.createRef
const MapEditor = ({dimensions, paintTool, paintMode, deleteMode, currStamp, setCurrStamp, tileSize, setStampSelected}) => {

    //Canvas Refs
    const lineCanvasRef = useRef(null);
    const stampCanvasRef = useRef(null);
    const gridCanvasRef = useRef(null);
    const borderCanvasRef = useRef(null);
    const overlayCanvasRef = useRef(null);
    const solidCanvasRef = useRef(null);
    const dotCanvasRef = useRef(null);

    //Context Refs
    const lineContextRef = useRef(null);
    const stampContextRef = useRef(null);
    const gridContextRef = useRef(null);
    const borderContextRef = useRef(null);
    const overlayContextRef = useRef(null);
    const solidContextRef = useRef(null);
    const dotContextRef = useRef(null);

    //Canvas operation Refs
    const startCoordsRef = useRef([]);
    const paintPointsRef = useRef([]);
    const stampImageRef = useRef(null);
    const brushColorRef = useRef("black");
    const brushSizeRef = useRef(3);
    const guideRadiusRef = useRef(2);
    const guideHoverRadiusRef = useRef(6);
    const snapDistanceRef = useRef(12);

    //Viewport Refs
    const panningStartScreenXRef = useRef(0);
    const panningStartScreenYRef = useRef(0);
    const panningStartCameraXRef = useRef(0);
    const panningStartCameraYRef = useRef(0);
    const viewportRef = useRef(null);
    const canvasStageRef = useRef(null);
    const viewportStateRef = useRef(createInitialViewportState());

    //Object refs
    const editorContextRef = useRef(null);
    const commandManagerRef = useRef(null);
    const mapStateRef = useRef(createInitialMapState(dimensions, tileSize));

    /**Mode here tells the system what exactly is going on at the moment. Mode can equal:
     * -inactive: default, nothing is actively being done.
     * -painting: The user is currently drawing on the canvas
     * -selection: stamp selection is active, disable guide dots/painting, enables stamp clicking
     * -panning: the panning tool is active, used to make the cursor grabby and disable guidedots/painting. Panning is also a tool but this is in here for so middle mouse panning works
     * -selected: a stamp is selected and can be interacted with.
     * -resizing-stamp: a stamp handle is being dragged to resize.
     * -moving-stamp:a stamp is being dragged to move.
    */
    const interactionStateRef = useRef({mode: "painting", tool: paintMode, deletion: deleteMode, grabbing: false, middlePan: false, activeStampHandle: null});
    
    //Flag to keep toolbar from loading before dependancies exist
    const [editorContextReady, setEditorContextReady] = useState(false);

    //Stamp Refs
    const currStampRef = useRef(currStamp);
    const selectedStampRef = useRef(null);

    /**
     * Initializes our editor context and creates a new command editor to support brush execution and undoing
     */
    useEffect(() => {
        editorContextRef.current = {
            solidCanvasRef,
            gridCanvasRef,
            borderCanvasRef,
            lineCanvasRef,
            stampCanvasRef,
            overlayCanvasRef,
            dotCanvasRef,

            solidContextRef,
            gridContextRef,
            borderContextRef,
            lineContextRef,
            stampContextRef,
            overlayContextRef,
            dotContextRef,

            mapStateRef,
            interactionStateRef,
            viewportStateRef,
            startCoordsRef,
            paintPointsRef,
            panningStartScreenXRef,
            panningStartScreenYRef,
            panningStartCameraXRef,
            panningStartCameraYRef,

            viewportRef,
            canvasStageRef,

            guideRadiusRef,
            guideHoverRadiusRef,

            commandManagerRef
        }

        commandManagerRef.current = new CommandManager(editorContextRef.current);

        setEditorContextReady(true);

    }, []);

    /**
     * Initializes canvases and several drawing tools.
     */
    useEffect(() => {

        if (!lineCanvasRef.current || !gridCanvasRef.current)
        {
            return
        }

        //Setting up contexts
        lineContextRef.current = lineCanvasRef.current.getContext("2d");
        stampContextRef.current = stampCanvasRef.current.getContext("2d");
        gridContextRef.current = gridCanvasRef.current.getContext("2d");
        borderContextRef.current = borderCanvasRef.current.getContext("2d");
        overlayContextRef.current = overlayCanvasRef.current.getContext("2d");
        solidContextRef.current = solidCanvasRef.current.getContext("2d");
        dotContextRef.current = dotCanvasRef.current.getContext("2d");

        //Initializing viewport
        viewportRef.current = document.getElementById("viewport");

        //Sizes every canvas to fit the viewport
        resizeCanvas(lineCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);
        resizeCanvas(stampCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);
        resizeCanvas(gridCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);
        resizeCanvas(borderCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);
        resizeCanvas(overlayCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);
        resizeCanvas(solidCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);
        resizeCanvas(dotCanvasRef.current, viewportRef.current.clientWidth, viewportRef.current.clientHeight);


       //Listeners are made as class methods so they can be removed before being applied
       //This prevents the confusing and breaking behavior of listeners getting duplicated on a rerender.
       viewportRef.current.removeEventListener('pointerdown', onPointerDown);
       viewportRef.current.addEventListener('pointerdown', onPointerDown);

       viewportRef.current.removeEventListener('pointermove', onPointerMove);
       viewportRef.current.addEventListener('pointermove', onPointerMove);

       viewportRef.current.removeEventListener('pointerup', onPointerUp);
       viewportRef.current.addEventListener('pointerup', onPointerUp);

       viewportRef.current.removeEventListener('pointerleave', onPointerLeave);
       viewportRef.current.addEventListener('pointerleave', onPointerLeave);

       viewportRef.current.removeEventListener('contextmenu', blockContextMenu);
       viewportRef.current.addEventListener('contextmenu', blockContextMenu);

       viewportRef.current.removeEventListener('wheel', onPointerWheel);
       viewportRef.current.addEventListener('wheel', onPointerWheel, {passive: false});

       //Draws all the visual guides
       drawInitialVisuals(editorContextRef, tileSize);

        //Loads in the initial stamp image
        loadStamp(currStamp)

    }, []);

    /**
     * Loads a new stamp whenever it is changed, updates the ref because my listeners don't play nicely with the useState
     */
    useEffect(() => {

        loadStamp(currStamp);
        currStampRef.current = currStamp;

    }, [currStamp]);

    /**
     * Updates the paintTool when changed in parent
     */
    useEffect(() => {
        
        interactionStateRef.current.tool = paintTool;

    }, [paintTool]);

    /**
     * Updates the paintMode when changed in parent
     */
    useEffect(() => {
        
        interactionStateRef.current.mode = paintMode;

        if (paintMode === "panning")
        {
            viewportRef.current.style.cursor = "grab";
        }
        else
        {
            viewportRef.current.style.cursor = "default";
        }
        
    }, [paintMode])

    /**
     * Updates delete mode when changed in parent
     */
    useEffect(() => {

        interactionStateRef.current.deletion = deleteMode;

    }, [deleteMode]);

    /**
     * Loads the current stamp into an image that can be drawn on a canvas
     * Used for previews
     */
    const loadStamp = (stampData) =>
    {
        if (!stampData) {
            stampImageRef.current = null;
            return;
        }

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = stampData.image;

        img.onload = () => {
            stampImageRef.current = img;
        };

        img.onerror = () => {
            stampImageRef.current = null;
        };
    };

    /********************************************************************************
     * Overlay Canvas Listeners
     ********************************************************************************/

    /**
    * Overlay mouse click listener
    */
    const onPointerDown = (event) => {

        event.preventDefault();

        //Makes right clicks cancel the current action
        if (event.button === 2)
        {
            //Snaps the interaction state back to selection if in use
            if (interactionStateRef.current.mode === "selection" || 
                interactionStateRef.current.mode === "selected" || 
                interactionStateRef.current.mode === "resizing-stamp" || 
                interactionStateRef.current.mode === "moving-stamp")
            {
                interactionStateRef.current.mode = "selection";
            }

            //Clears data for any in-progress polygons
            else if (interactionStateRef.current.tool === "polygon")
            {
                paintPointsRef.current = [];
                interactionStateRef.current.mode = "inactive";
            }

            else
            {
                interactionStateRef.current.mode = "inactive";
            }

            viewportRef.current.style.cursor = "default";
            overlayContextRef.current.clearRect(0, 0, overlayContextRef.current.canvas.width, overlayContextRef.current.canvas.height);
            
            return;
        }

        //Middle mouse allows panning
        else if (event.button === 1 && interactionStateRef.current.mode !== "panning")
        {
            interactionStateRef.current.middlePan = true;
            interactionStateRef.current.mode = "panning";
        }

        //Gets the position of the pointer
        const pointer = getPointerData(event, viewportRef.current, viewportStateRef.current);

        //Break out to handle panning
        if (interactionStateRef.current.mode === "panning")
        {            
            panPointerDown(editorContextRef, pointer);
            
            //Prevents text selection and dragging quirks
            event.preventDefault();
            
            return;
        }
            
        //Checks whether the cursor is in range of a guide point
        let guidePoint = nearestGuidePoint(pointer.world.x, pointer.world.y, tileSize, snapDistanceRef.current)

        //Click functions by mode
        switch (interactionStateRef.current.tool)
        {
            case "line":
                linePointerDown(editorContextRef, guidePoint);
                break;

            case "square":
                rectanglePointerDown(editorContextRef, guidePoint);
                break;

            case "circle":
                circlePointerDown(editorContextRef, guidePoint);
                break;

            case "polygon":
                polygonPointerDown(editorContextRef, guidePoint);
                break;

            case "stamp":
                stampPointerDown(editorContextRef, guidePoint, currStampRef.current, pointer.world, selectedStampRef, setStampSelected, setCurrStamp);
                break;
            
            default:
                return;
        }
    }

    /**
    * Overlay mouse movement listener
    */
    const onPointerMove = (event) => {

        //Renders a guide dot to show user where their brush will snap to, drawing or not.
        const pointer = getPointerData(event, viewportRef.current, viewportStateRef.current);
        const guidePoint = nearestGuidePoint(pointer.world.x, pointer.world.y, tileSize, snapDistanceRef.current);

        const overlayContext = overlayContextRef.current;
        const { zoom, cameraX, cameraY } = viewportStateRef.current;

        //Clears all overlays if not in selection mode, so new ones can be rendered.
        if (interactionStateRef.current.mode !== "selection" && interactionStateRef.current.mode !== "selected")
        {
            // Clear in screen coordinates.
            overlayContext.setTransform(1, 0, 0, 1, 0, 0);
            overlayContext.clearRect(
                0,
                0,
                overlayContext.canvas.width,
                overlayContext.canvas.height
            );
        }

        // Draw world-space elements in camera-transformed coordinates.
        overlayContext.setTransform(
            zoom, 0,
            0, zoom,
            cameraX, cameraY
        );

        overlayContextRef.current.save();

        //Function selector, ignored when actively panning
        if (!interactionStateRef.current.grabbing)
        {
            switch (interactionStateRef.current.tool)
            {
                case "line":
                    linePointerMove(editorContextRef, pointer, brushSizeRef, brushColorRef, guidePoint);
                    break;

                case "square":
                    rectanglePointerMove(editorContextRef, brushSizeRef, pointer, guidePoint, brushColorRef);
                    break;

                case "circle":
                    circlePointerMove(editorContextRef, pointer, brushSizeRef, guidePoint, brushColorRef);
                    break;

                case "polygon":
                    polygonPointerMove(editorContextRef, brushSizeRef, guidePoint, brushColorRef, pointer);
                    break;

                case "stamp":
                    stampPointerMove(editorContextRef, guidePoint, stampImageRef.current, currStamp, pointer.world, selectedStampRef);
                    break;
                    
                //Just break in the case of panning
                case "pan":
                    break;

                default:
                    return;
            }
        }

        overlayContextRef.current.restore();

        //Draws active guide dot if not panning or selecting, handles panning otherwise.
        if (interactionStateRef.current.mode !== "panning" && interactionStateRef.current.mode !== "selected" && interactionStateRef.current.mode !== "selection")
        {
            drawHoverGuide(overlayContextRef, guidePoint, interactionStateRef.current.deletion, guideHoverRadiusRef);
        }

        //This block calls all of the helpers that rerender the viewport's contents to reflect movement
        else
        {
            if (interactionStateRef.current.grabbing)
            {
                panPointerMove(editorContextRef, pointer);
                viewportMovementRerender();
            }
        }
    }

    /**
     * Viewport MouseUp Listener
     */
    const onPointerUp = (event) =>
    {
        const pointer = getPointerData(event, viewportRef.current, viewportStateRef.current);

        const guidePoint = nearestGuidePoint(pointer.world.x, pointer.world.y, tileSize, snapDistanceRef.current);

        //Stamp editing release
        if ((interactionStateRef.current.mode === "moving-stamp" || interactionStateRef.current.mode === "resizing-stamp") && guidePoint)
        {
            stampPointerUp(editorContextRef, guidePoint, selectedStampRef, setStampSelected)
        }

        //Panning release
        if (interactionStateRef.current.grabbing)
        {
            panPointerUp(editorContextRef, event);
            overlayCanvasRef.current.releasePointerCapture(event.pointerId);
        }
        
    }

    /**
     * Viewport MouseLeave Listener
     */
    const onPointerLeave = (event) =>
    {
        //Clears the overlay canvas of any previews
        overlayContextRef.current.clearRect(0, 0, overlayContextRef.current.canvas.width, overlayContextRef.current.canvas.height);

        //Fixes pointer settings if panning
        if (interactionStateRef.current.mode === "panning")
        {
            interactionStateRef.current.grabbing = false;
            viewportRef.current.style.cursor = "grab";

            //Restores default tool functionality if not set to pan
            if (interactionStateRef.current.tool !== "pan")
            {
                interactionStateRef.current.mode = "inactive";
                viewportRef.current.style.cursor = "default";
            }
            
        }

    }

    /**
     * Viewport ContextMenu Blocker
     */
    const blockContextMenu = (event) =>
    {
        event.preventDefault();
    }

    /**
     * Viewport MouseWheel Listener
     */
    const onPointerWheel = (event) => {

        event.preventDefault();

        zoomPointerWheel(editorContextRef, event);

       viewportMovementRerender();
    };

    /**
     * Rerenders every portion of the viewport that needs to be redrawn on a camera move
     */
    const viewportMovementRerender = () =>
    {
        drawViewportGrid(editorContextRef, tileSize);
        drawViewportSolid(editorContextRef);
        rebuildLineCanvas(editorContextRef.current);
        rebuildStampCanvas(editorContextRef.current);
        drawGuideDots(editorContextRef);
    }

    /**
     * Temporary logging helper
     */
    const logger = () => {
        console.log(interactionStateRef.current)
        console.log(mapStateRef.current);
        console.log(viewportStateRef.current)
    }

    /***********************************************************************
     * 
     * UI
     * 
     ***********************************************************************/
    return ( 
        <div>
            {editorContextReady && <MapEditorToolBar editorContextRef={editorContextRef}></MapEditorToolBar>}
            <div id="viewport" className="map-viewport">
                <canvas ref={stampCanvasRef} className="stamp-canvas"></canvas>
                <canvas ref={lineCanvasRef} className="line-canvas"></canvas>
                <canvas ref={overlayCanvasRef} className="overlay-canvas"></canvas>
                <canvas ref={dotCanvasRef} className="dot-canvas"></canvas>
                <canvas ref={borderCanvasRef} className="border-canvas"></canvas>
                <canvas ref={solidCanvasRef} className="solid-canvas"></canvas> 
                <canvas ref={gridCanvasRef} className="grid-canvas"></canvas> 
                <div ref={canvasStageRef} className="canvas-stage">
                    <div style={{position: " ", width: dimensions[0] * tileSize, height: dimensions[1] * tileSize}}>
                        
                    </div>
                </div>
                
            </div>
            <div>
                <button onClick={logger}>test</button>
            </div>
        </div>
    );
}
 
export default MapEditor;