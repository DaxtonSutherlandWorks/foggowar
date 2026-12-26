import '../styles/WorkSpacePanel.css';

const WorkSpacePanel = ({location, isOpen, onToggle, content}) => {
    
    return ( 
        <div className={`workspace-panel ${location} ${isOpen ? 'open' : ''}`}>
            <button className="panel-tab" onClick={onToggle} aria-expanded={isOpen}></button>

            <div className="panel-content">
                {content}
            </div>
        </div>
     );

}
 
export default WorkSpacePanel;