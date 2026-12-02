import React, { useEffect } from "react";

import questionBox from "./components/QuestionBox";
import TopButtons from "./components/TopButtons";
import gameCanvas from "./components/GameCanvas";
import ItemTray from "./components/ItemTray";

import "./App.css";

function App() {
  useEffect(() => {
    import("./game.js").catch((error) => {
      console.error("Game could not be loaded:", error);
    });
  }, []);
      
  return (
    <div id="gameBox">
      <gameCanvas/>
      <questionBox/>
      <TopButtons/>
      <ItemTray/>
    </div>
  );
}

export default App;