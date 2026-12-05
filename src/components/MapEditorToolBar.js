import { toolbarImport, toolbarPNGExport, toolbarRedo, toolbarSave, toolbarUndo } from "../helpers/ToolbarUtils";
import UndoIcon from "../img/undoIcon.svg";
import RedoIcon from "../img/redoIcon.svg";
import SaveIcon from "../img/saveIcon.svg";
import ImportIcon from "../img/importIcon.svg";
import pngExportIcon from "../img/pngExportIcon.svg";
import { useEffect, useRef, useState } from "react";

const MapEditorToolBar = ({editorContextRef}) => {
    
    const commandManagerRef = editorContextRef.current.commandManagerRef;
    const mapStateRef = editorContextRef.current.mapStateRef;

    const mapUploadRef = useRef(null);

    useEffect(() => {
        //Setting up buttons
        mapUploadRef.current.click();
    }, []);

    
    return ( 
        <div>
            {/*Tool Bar*/}
            <div className="tool-bar" style={{maxWidth: "700px"}}>
                <button onClick={() => toolbarUndo(commandManagerRef)}><img src={UndoIcon} alt="Undo button"></img></button>
                <button onClick={() => toolbarRedo(commandManagerRef)}><img src={RedoIcon} alt="Redo button"></img></button>
                <button onClick={() => toolbarSave(mapStateRef, document)}><img src={SaveIcon} alt="Save button"></img></button>
                <button onClick={() => mapUploadRef.current.click()}><img src={ImportIcon} alt="Import button"></img></button>
                <input type="file"
                accept=".fog"
                ref={mapUploadRef}
                style={{display:"none"}}
                onChange={(e) => toolbarImport(e, editorContextRef, mapStateRef)} />
                <button onClick={() => toolbarPNGExport(document, editorContextRef)}><img src={pngExportIcon} alt="PNG button"></img></button>
            </div>
        </div>
        
     );
}
 
export default MapEditorToolBar;