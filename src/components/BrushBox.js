import "../styles/BrushBox.css"
import BrushIcon from "../img/brushIcon.svg"
import LineIcon from "../img/lineIcon.svg"
import SquareIcon from "../img/squareIcon.svg"
import CircleIcon from "../img/circleIcon.svg"
import PolygonIcon from "../img/polygonIcon.svg"
import StampIcon from "../img/stampIcon.svg"
import PanIcon from "../img/panIcon.svg"
import { getAllStampsByCategory, getStamp, StampDatabase } from "../stamps/StampDatabase"
import { useState } from "react"

//TODO: Stamp selection is broken, still using old logic.

const BrushBox = ({paintTool, paintToolSetter, paintMode, paintModeSetter, deleteMode, deleteModeSetter, currStamp, setCurrStamp, stampSelected}) => {
    
    const [activeMenu, setActiveMenu] = useState("brush");

    //Sets up HTML elements for stamps.
    const stamps = getAllStampsByCategory();

    const handleStampSelectionClick = (event) => {
        let selection = event.target.closest('button').id.split("-");
        let category = event.target.closest('div').id;
        
        setCurrStamp(StampDatabase[category].stamps[selection[0]]);
    }

    
    const stampCategories = Object.values(StampDatabase).map(category => {
        const stampGridItems = Object.values(category.stamps).map(stamp =>
            <button
                key={stamp.id}
                id={stamp.id + "-selection-button"}
                className="stamp-grid-item"
                onClick={handleStampSelectionClick}
                disabled={stampSelected}
                style={{
                    backgroundColor:
                        currStamp.name === stamp.name
                            ? "#8171D5"
                            : "#E9E5F7"
                }}
            >
                <img src={stamp.image} alt="" />
                <span>{stamp.name}</span>
            </button>
        );

        return (
            <details
                key={category.id}
                className="stamp-category"
            >
                <summary>{category.name}</summary>

                <div id={category.id} className="stamp-overlay-grid">
                    {stampGridItems}
                </div>
            </details>
        );
    });


    /**
     * Changes the parent paintMode useState to match user brush selection
     */
    const handleBrushChange = (event) => {

        //Gets id prefix
        let id = event.target.closest('button').id.split("-")

        switch (id[0])
        {
            case "line":
                paintToolSetter("line");
                paintModeSetter("inactive");
                break;
            case "square":
                paintToolSetter("square");
                paintModeSetter("inactive");
                break;
            case "circle":
                paintToolSetter("circle");
                paintModeSetter("inactive");
                break;
            case "polygon":
                paintToolSetter("polygon");
                paintModeSetter("inactive");
                break;
            case "stamp":
                paintToolSetter("stamp");
                paintModeSetter("inactive");
                break;
            case "pan":
                paintToolSetter("pan");
                paintModeSetter("panning");
                break;
            default:
                return;
        }
    }

    const handleStampOverlayActivation = (event) => {
        paintToolSetter("stamp");
        paintModeSetter("inactive");

        setActiveMenu("stamp")
    }

    const handleSelectionChange = (event) => {
        paintModeSetter("selection");
        deleteModeSetter(false);
    }

    const handleOverlayDeactivation = (event) => {
        paintToolSetter("line");
        paintModeSetter("inactive");
        
        setActiveMenu("brush");
    }

    

    const handleDeleteChange = (event) => {
        
        paintModeSetter("inactive");

        //Gets id prefix
        let id = event.target.id.split("-")

        if (id[0] === "draw")
        {
            deleteModeSetter(false);
        }
        else
        {
            deleteModeSetter(true);
        }
    }

    return (
        <div className="tool-container">
            
            {/* Left Sidebar */}
            <div className="tool-sidebar">
                <button
                    id="brush-button"
                    className={activeMenu === "brush" ? "active" : ""}
                    onClick={handleOverlayDeactivation}
                >
                    <img src={BrushIcon} alt="" />
                    <span>Brushes</span>
                </button>

                <button
                    id="stamp-button"
                    className={activeMenu === "stamp" ? "active" : ""}
                    onClick={handleStampOverlayActivation}
                >
                    <img src={StampIcon} alt="" />
                    <span>Stamps</span>
                </button>
            </div>
            
            {/* Main Tool Box */}
            <div className="brush-box">
                {/* Base Menu */}
                <div className="brush-grid">
                    <button
                        id="line-button"
                        className={`icon-button ${paintTool === "line" && paintMode !== "panning" ? "active" : ""}`}
                        disabled={paintMode === "painting"}
                        onClick={handleBrushChange}
                    >
                        <img src={LineIcon} alt="" />
                        <span>Line</span>
                    </button>

                    <button
                        id="square-button"
                        className={`icon-button ${paintTool === "square" && paintMode !== "panning" ? "active" : ""}`}
                        disabled={paintMode === "painting"}
                        onClick={handleBrushChange}
                    >
                        <img src={SquareIcon} alt="" />
                        <span>Rectangle</span>
                    </button>

                    <button
                        id="circle-button"
                        className={`icon-button ${paintTool === "circle" && paintMode !== "panning" ? "active" : ""}`}
                        disabled={paintMode === "painting"}
                        onClick={handleBrushChange}
                    >
                        <img src={CircleIcon} alt="" />
                        <span>Circle</span>
                    </button>

                    <button
                        id="polygon-button"
                        className={`icon-button ${paintTool === "polygon" && paintMode !== "panning" ? "active" : ""}`}
                        disabled={paintMode === "painting"}
                        onClick={handleBrushChange}
                    >
                        <img src={PolygonIcon} alt="" />
                        <span>Polygon</span>
                    </button>

                    <button
                        id="pan-button"
                        className={`icon-button ${paintMode === "panning" ? "active" : ""}`}
                        disabled={paintMode === "painting"}
                        onClick={handleBrushChange}
                    >
                        <img src={PanIcon} alt="" />
                        <span>Pan</span>
                    </button>
                </div>
                    
                {/* Draw/Delete Toggles */}
                <div className="brush-mode-container">
                    <button
                        className={`mode-button ${!deleteMode ? "active" : ""}`}
                        id="draw-button"
                        disabled={paintMode === "painting"}
                        onClick={handleDeleteChange}
                    >
                        Draw
                    </button>

                    <button
                        className={`mode-button ${deleteMode ? "active" : ""}`}
                        id="delete-button"
                        disabled={paintMode === "painting"}
                        onClick={handleDeleteChange}
                    >
                        Delete
                    </button>
                </div>

                {/* Info Box */}
                <div className="info-box">
                    <p><span>Line:</span> Draw a line from point A to B.</p>
                    <p><span>Rectangle:</span> Clear or fill a rectangle.</p>
                    <p><span>Circle:</span> Clear or fill a cirlce.</p>
                    <p><span>Polygon:</span> Clear or fill a polygon by placing points, ending where you started.</p>
                    <p><span>Stamp:</span> Place a stamp in an open tile.</p>
                    <p><span>Pan:</span> Drag the map to change your view.</p>
                    <p><span>Right Click</span> during an action to cancel.</p>
                </div>
            
                {/* Overlays TODO: Remove if no more overlays are needed*/}
                {/* Stamp Overlay */}
                <div id="stamp-overlay" className={`stamp-overlay ${activeMenu === "stamp" ? "open" : ""}`}>
                    <div class="stamp-overlay-header">
                        <h3>Stamp Library</h3>
                    </div>
                    {/* Scrollable Category Box */}
                    <div className="stamp-category-list">
                        {stampCategories}
                    </div>
                    <div className="mode-selection-container">
                        <button
                            className={`mode-button ${paintMode === "selection" ? "active" : ""}`}
                            id="select-button"
                            disabled={paintMode === "painting"}
                            onClick={handleSelectionChange}
                        >
                            Select Stamp
                        </button>

                        <button
                            className={`mode-button ${!deleteMode && paintMode !== "selection" ? "active" : ""}`}
                            id="draw-button"
                            disabled={paintMode === "painting"}
                            onClick={handleDeleteChange}
                        >
                            Add Stamp
                        </button>

                        <button
                            className={`mode-button ${deleteMode && paintMode !== "selection" ? "active" : ""}`}
                            id="delete-button"
                            disabled={paintMode === "painting"}
                            onClick={handleDeleteChange}
                        >
                            Delete Stamp
                        </button>
                    </div>
                </div>
            </div>
        </div>
     );
}
 
export default BrushBox;