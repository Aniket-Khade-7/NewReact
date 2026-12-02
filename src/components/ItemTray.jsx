import React from "react";

const items = [
  ["snow", "Snow", "Snow.png"],
  ["clownfish", "Clownfish", "Clown_fish.png"],
  ["ghafTree", "Ghaf tree", "Ghaf_tree.png"],
  ["penguin", "Penguin", "Penguin.png"],
  ["elephant", "Elephant", "Elephant.png"],
  ["oasis", "Oasis", "Oasis.png"],
  ["fox", "Fox", "Fox_2.png"],
  ["rocks", "Rocks", "Rock_01.png"],
  ["sand", "Sand", "Sand.png"],
  ["mud", "Mud", "Mud.png"],
  ["oceanWaves", "Ocean waves", "Ocean_wave.png"],
  ["iceSurface", "Ice surface", "Ice_surface.png"],
  ["oryx", "Oryx", "Orynx.png"],
  ["lizard", "Lizard", "Lizard.png"],
  ["desertGrasses", "Desert grasses", "Food.png"],
  ["pineTree", "Pine tree", "Pine_tree.png"],
];

function ItemTray() {
  return (
    <div id="bottomBar">
      <button id="prevBtn" className="arrow-btn">
        ◀
      </button>

      <div id="scrollBox">
        <div id="itemsList">
          {items.map(([id, name, image]) => (
            <div className="item-card" data-id={id} data-img={image} key={id}>
              <img src={`/Assets/${image}`} alt={name} draggable="false" />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </div>
                  
      <button id="nextBtn" className="arrow-btn">
        ▶
      </button>
    </div>
  );
}

export default ItemTray;     