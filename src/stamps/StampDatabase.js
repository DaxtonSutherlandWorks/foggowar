import Castle from "../stamps/castleStamp.svg";
import Fence from "../stamps/fenceStamp.svg";
import Gate from "../stamps/gateStamp.svg";
import Grass from "../stamps/grassStamp.svg";
import Rubble from "../stamps/rubbleStamp.svg";
import Tent from "../stamps/tentStamp.svg";
import Tree from "../stamps/treeStamp.svg";
import Water from "../stamps/waterStamp.svg";

//TODO: Make new getters for the new system.
//TODO: automate this IMPORTANT COMPATABILITY NOTE: Stamp SVG must have [preserveAspectRatio="none"] added to their opening tag for stretching during a resize.
export const StampDatabase = {

    simpleIconCategory: {
        id: "simpleIconCategory",
        name: "Simple Icons",
        stamps: {
            tree: {
                id: "tree",
                name: "Tree",
                category: "simpleIconCategory",
                image: Tree,
                width: 70,
                height: 70
            },

            castle: {
                id: "castle",
                name: "Castle",
                category: "simpleIconCategory",
                image: Castle,
                width: 70,
                height: 70
            },

            fence: {
                id: "fence",
                name: "Fence",
                category: "simpleIconCategory",
                image: Fence,
                width: 70,
                height: 70
            },

            gate: {
                id: "gate",
                name: "Gate",
                category: "simpleIconCategory",
                image: Gate,
                width: 70,
                height: 70
            },

            rubble: {
                id: "rubble",
                name: "Rubble",
                category: "simpleIconCategory",
                image: Rubble,
                width: 70,
                height: 70
            },

            tent: {
                id: "tent",
                name: "Tent",
                category: "simpleIconCategory",
                image: Tent,
                width: 70,
                height: 70
            },

            grass: {
                id: "grass",
                name: "Grass",
                category: "simpleIconCategory",
                image: Grass,
                width: 70,
                height: 70
            },

            water: {
                id: "water",
                name: "Water",
                category: "simpleIconCategory",
                image: Water,
                width: 70,
                height: 70
            },
        }
    },

    //simpleSpriteCategory: {

   // }

}

/*export function getStamp(id) 
{
    return StampDatabase[id];
}*/

export function getAllStampsByCategory() 
{
    return Object.values(StampDatabase);
}

/*export function getCategory(category)
{
    return Object.values(StampDatabase).filter(stamp => stamp.category === category);
}*/