import '../styles/WorkSpace.css';
import WorkSpacePanel from './WorkSpacePanel';
import { useState } from 'react';

const WorkSpace = ({mapEditor, leftContent, rightContent, topContent}) => {
    
    //Menu states
    const [topOpen, setTopOpen] = useState(false);
    const [leftOpen, setLeftOpen] = useState(false);
    const [rightOpen, setRightOpen] = useState(false);
    
    return ( 
        <div className='workspace'>
            <div className="workspace-map">
                {mapEditor}
            </div>

            <WorkSpacePanel location="top" isOpen={topOpen} onToggle={() => setTopOpen(!topOpen)} content={topContent}/>

            <WorkSpacePanel location="left" isOpen={leftOpen} onToggle={() => setLeftOpen(!leftOpen)} content={leftContent} />

            <WorkSpacePanel location="right" isOpen={rightOpen} onToggle={() => setRightOpen(!rightOpen)} content={rightContent}/>

        </div>
     );
}
 
export default WorkSpace;