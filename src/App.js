import { useState } from 'react';
import './App.css';
import BrushBox from './components/BrushBox';
import MapEditor from './components/MapEditor';
import Header from './components/Header';
import Footer from './components/Footer';
import { StampDatabase } from './stamps/StampDatabase';

function App() {

  const [paintTool, paintToolSetter] = useState("line");
  const [drawStamp, setDrawStamp] = useState(StampDatabase["tree"]);
  const [paintMode, paintModeSetter] = useState("inactive");
  const [deleteMode, setDeleteMode] = useState(false);
  const [dimensions, setDimensions] = useState([100,100]);
  const [stampSelected, setStampSelected] = useState(false);

  return (
    <div className='page-content'>
      <Header></Header>
      <div className='workspace'>
        <BrushBox paintTool={paintTool} paintToolSetter={paintToolSetter} paintMode={paintMode} paintModeSetter={paintModeSetter} deleteMode={deleteMode} deleteModeSetter={setDeleteMode} currStamp={drawStamp} setCurrStamp={setDrawStamp} stampSelected={stampSelected}></BrushBox>
        <MapEditor dimensions={dimensions} dimensionsSetter={setDimensions} paintTool={paintTool} paintMode={paintMode} setPaintMode={paintModeSetter} deleteMode={deleteMode} currStamp={drawStamp} setCurrStamp={setDrawStamp} stampSize={[70,70]} tileSize={70} setStampSelected={setStampSelected}></MapEditor>
      </div>
      <Footer></Footer>
    </div>
  );
}

export default App;
