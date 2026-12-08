import "../styles/Footer.css";

const Footer = () => {
    return ( 
        <div>
            <h3 style={{textAlign: "center"}}>Thanks for visiting!</h3>
            <h4 style={{textAlign: "center"}}>My Links:</h4>
            <div style={{display: "flex"}}>
                <div style={{display: "flex", margin: "auto"}}>
                    <a href="https://www.daxtonsutherlandworks.com/">Portfolio Website</a>
                    <p style={{margin: "0px", marginInline: "5px"}}>---</p>
                    <a href="https://www.linkedin.com/in/daxtons/">LinkedIn</a>
                    <p style={{margin: "0px", marginInline: "5px"}}>---</p>
                    <a href="https://github.com/DaxtonSutherlandWorks/foggowar">V0.1.0 Source Code</a>
                </div>
            </div>
            <div className="update-card">
                <div className="update-card-inner">
                    <h1>V0.1.3 - 12/7/26</h1>
                    <p>
                        Update number four is here, and it is one I am very excited for. There's only one feature to this one, however it represents a major architectural change that had ripple effects throughout nearly every other piece of the project.
                        The limited size canvas is gone for good, and users now have access to a functionally infinite map to draw on! That's the update, no fancy bullet list this time. The rest of this update is just me explaining my thought process on this change. 
                    </p>
                    <p>
                        My limited size canvas was, frankly, a very naive approach to what I wanted to accomplish. I'm not even being hard on myself, the naive approach is a genuine term in software development.
                        Having never worked with HTML canvases before this project, I didn't really know what they were capable of and this combined with my future vision for this project led me down this restrictive and ineffetiant path.
                        When I started, I viewed canvases as fixed representations of the bounds of the world but I came to a much better understanding of a canvas' capabilities while research the efficiency problems that my old approach was causing.
                        Before this update, I had been layering several canvases and making them bigger when the user asked to during a resize. Believe it or not, the whole browser screaming for mercy when I tried to pan the 2-ish gigabyte layered canvas
                        monster I had created got me thinking about efficiency improvements, and research led me to realize my misconceptions led to an architecture that needed to change.
                    </p>
                    <p>
                        Fortunately, well documented and understood code makes it easy to pivot when these things happen and various user made resources accross the web showing why my specific approach was a bad idea showed me the light.
                        I think that is perhaps my favorite part of software development: the experience of seeing your approach be polietly eviserated by someone a lot smarter than you, and being glad that it happened because you learned something the hard way,
                        intemately understand the, expand your view how you can approach something, and make a better product after all is said and done. The canvas system has been rebuilt to use my canvas stack as a viewport onto an infinite, defined world that 
                        carries on existing no matter where the user is looking. This was the way all along, I am glad to have found and gotten a lot of experience in the proccess.
                    </p>
                    <p>Well, that was a lot of words to say that the canvas is infinite now and my architecture is more appropriate to the use case. I recognize that this is not the most professional update log, however this project is meant to be a demonstration of my 
                        progress as a creator and how I approach projects. I felt it was important to highlight what a learning experience this was, even if it makes me look silly and uninformed. It happens to all of us, I imagine, and I can say for sure that my initial draft of my next project's architecture will reflect this experience .
                        As always, if you're interested in other things I've made or just getting to know me, please visit one of my personal links above.</p>
                </div>
            </div>
            <div className="update-card">
                <div className="update-card-inner">
                    <h1>V0.1.2 - 10/9/26</h1>
                    <p>
                        The third update for Foggowar has arrived, and it's a big one! Truthfully, this could have been two version's worth of additons, but I just kept climbing and climbing until I was looking behind me
                        to see a the slope of a mighty mountain. Well, perhaps just a particularly large foot hill, but I am happy to be here all the same! This update finishes off the basics, and entirely rehauls stamps.
                    </p>
                    <p>
                        Let's see what's new!
                    </p>
                    <h4>V0.1.2 Features:</h4>
                    <ul>
                        <li>Maps may now be exported to a PNG image.</li>
                        <li>Maps may now be resized for users wanting more space or to trim them down for an export.</li>
                        <ul>
                            <li>Resizing has been giving its own dynamic dialogue to give user's as much info as possible about how specifically they are resizing.</li>
                            <li>Resizing will preserve canvas content and update its positioning accordingly.</li>
                        </ul>
                        <li>Stamps have been entirely reworked. Originally, they were simple stickers to be added to the map and never touched beyond deletion. But now:</li>
                        <ul>
                            <li>The data representations for stamps have been fleshed out in preparation for future play features.</li>
                            <li>More stamps have been added and the road for future stamp additions has been paved.</li>
                            <li>Users may now use stamps with far less placement restrictions.</li>
                            <li>Stamps are now fully editable! They can now be moved and resized.</li>
                        </ul>
                        <li>The brush box has been restyled, while the stamp tool has been broken off into its own menu to accomidate its increased functionality.</li>
                        <li>Updated the canvas' behavior when the pointer leaves to no longer leave previews or allow for continued panning.</li>
                        <li>Added the ability to cancel canvas actions with a right click.</li>
                    </ul>
                    <p>As always, if you're interested in other things I've made or just getting to know me, please visit one of my personal links above.</p>
                </div>
            </div>
            <div className="update-card">
                <div className="update-card-inner">
                    <h1>V0.1.1 - 5/11/26</h1>
                    <p>
                        The second public version of Foggowar has released, now with even more functionality! Much like my last update, I am bringing a blend of functionality and future scalability with this one. The biggest architectural theme of this update was the transition from a costly image
                        parsing system for processing the map and adding user input that was fine for a little proof of concept front end, to a more robust state based solution that allows for bigger maps, cleaner data exporting, and future plans. In short, this little page has graduated from a neat 
                        little demo to something that can really be built on beyond this editor.
                    </p>
                    <p>
                        Have a look at what's been added!
                    </p>
                    <h4>V0.1.1 Features:</h4>
                    <ul>
                        <li>Drawing no longer rerenders the whole canvas! It never really should have, but the focus of V0.1.0 was to learn about HTML canvases and how to use them then build from there.</li>
                        <ul>
                            <li>Rerenders are now limited to altered portions of the map for drawing.</li>
                            <li>Drawing no longer becomes exponentially more costly with every stroke.</li>
                            <li>The default map size is now 100x100 tiles, and can support more.</li>
                        </ul>
                        <li>The canvas now has states and data assosiated with it. This powers:</li>
                        <ul>
                            <li>Saving maps as a custom .fog file. This is just a JSON file but I have always wanted my own file extension.</li>
                            <li>Importing maps from .fog files.</li>
                            <li>Better performance.</li>
                            <li>Future uses for maps beyond just drawing are now possible... But still secret!</li>
                        </ul>
                        <li>Panning and zooming have been added to the editor to make use of these larger map sizes.</li>
                        <li>Cleaner source code for interested parties to read.</li>
                    </ul>
                    <p>As always, if you're interested in other things I've made or just getting to know me, please visit one of my personal links above.</p>
                </div>
            </div>
            <div className="update-card">
                <div className="update-card-inner">
                    <h1>V0.1.0 - 2/8/26</h1>
                    <p>
                        Welcome to the very first version of Foggowar! Foggowar is a personal project I am putting together that is all about designing, sharing, and using custom table top roleplaying game maps
                        with an emphasis on line of sight and object travesability. Though it is only a small frontend demo of a limited size map maker now, I plan to add many extensive features that I will be keeping
                        secret for now.
                    </p>
                    <p>
                        For now, this just a public demo with very limited UI beyond the map designer. It is locked to a 10x10 grid, there are no fancy visuals, and the purple on green background is a... Bold, visual choice though unsuprising if you're familiar with my other projects.
                        Really, the more interesting bits of this version are in the source code, because everything you see here is scalable and designed to complement other parts of this project I have planned. I invite you to tinker around with my little project here, and feel free to have a look at my source code up above.
                    </p>
                    <h4>V0.1.0 Features:</h4>
                    <ul>
                        <li>All the basic brush features of the map desinger elements of this project.</li>
                        <ul>
                            <li>Lines.</li>
                            <li>Rectangles.</li>
                            <li>Circles.</li>
                            <li>Polygons.</li>
                            <li>One placeholder stamp, a pretty tree.</li>
                            <li>All with applicaiton and deletion.</li>
                        </ul>
                        <li>Undo and Redo commands.</li>
                        <li>A robust command based architecture to support future features.</li>
                        <li>Fun colors.</li>
                    </ul>
                    <p>If you're interested in other things I've made or just getting to know me, please visit one of my personal links above.</p>
                </div>
            </div>
        </div>
     );
}
 
export default Footer;