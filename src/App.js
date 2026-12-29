import { useRef, useState } from 'react';
import './App.css';
import BrushBox from './components/BrushBox';
import MapEditor from './components/MapEditor';
import Header from './components/Header';
import { StampDatabase } from './stamps/StampDatabase';
import WorkSpace from './components/WorkSpace';
import MapEditorToolBar from './components/MapEditorToolBar';

function App() {

  const [paintTool, paintToolSetter] = useState("line");
  const [drawStamp, setDrawStamp] = useState(StampDatabase.simpleIconCategory.stamps["tree"]);
  const [paintMode, paintModeSetter] = useState("inactive");
  const [deleteMode, setDeleteMode] = useState(false);
  const [dimensions, setDimensions] = useState([100,100]);
  const [stampSelected, setStampSelected] = useState(false);

  //Flag to keep toolbar from loading before dependancies exist
  const [editorContextReady, setEditorContextReady] = useState(false);

  const editorContextRef = useRef(null);

  return (
    <div className='page-content'>
      <Header></Header>
      <WorkSpace 
        mapEditor={<MapEditor dimensions={dimensions} dimensionsSetter={setDimensions} paintTool={paintTool} paintMode={paintMode} setPaintMode={paintModeSetter} deleteMode={deleteMode} currStamp={drawStamp} setCurrStamp={setDrawStamp} stampSize={[70,70]} tileSize={70} setStampSelected={setStampSelected} editorContextRef={editorContextRef} setEditorContextReady={setEditorContextReady}/>}
        leftContent={<BrushBox paintTool={paintTool} paintToolSetter={paintToolSetter} paintMode={paintMode} paintModeSetter={paintModeSetter} deleteMode={deleteMode} deleteModeSetter={setDeleteMode} currStamp={drawStamp} setCurrStamp={setDrawStamp} stampSelected={stampSelected} />}
        rightContent={<p>Currently unused, future activity log</p>}
        topContent={editorContextReady && <MapEditorToolBar editorContextRef={editorContextRef}></MapEditorToolBar>}
      />
    </div>
  );
}

export default App;
