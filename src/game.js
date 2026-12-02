var scrollBox = document.getElementById("scrollBox");
var prevBtn = document.getElementById("prevBtn");
var nextBtn = document.getElementById("nextBtn");
var questionMsg = document.getElementById("questionMsg");
var resetBtn = document.getElementById("resetBtn");
var gameCanvas = document.getElementById("gameCanvas");

var CANVAS_W = 1920;
var CANVAS_H = 1080; 

var createStage = new createjs.Stage("gameCanvas");
createjs.Touch.enable(createStage);
createStage.enableMouseOver(20);

var bgContainer = new createjs.Container();
var sceneContainer = new createjs.Container();
createStage.addChild(bgContainer, sceneContainer);

createjs.Ticker.framerate = 60;
createjs.Ticker.addEventListener("tick", createStage);

var loader = new createjs.LoadQueue(false);

var manifest = [
  { id: "bgDry", src: "Assets/Trouble_in_the_Oasis_Title_Screen_BG1.png" },
  { id: "bgOasis", src: "Assets/Smooth_Desert_BG.png" },
  { id: "treeDry", src: "Assets/Ghaf_tree_small7.png" },
  { id: "treeOasis", src: "Assets/Ghaf_tree_OA2.png" },
  { id: "sun", src: "Assets/sun.png" },
  { id: "Oasis.png", src: "Assets/Oasis.png" },
  {
    id: "Rocks_hiding_without_lizard1.png",
    src: "Assets/Rocks_hiding_without_lizard1.png",
  },
  { id: "Rock_01.png", src: "Assets/Rock_01.png" },
  { id: "Sand.png", src: "Assets/Sand.png" },
  { id: "Mud.png", src: "Assets/Mud.png" },
  { id: "Ghaf_tree_OA2.png", src: "Assets/Ghaf_tree_OA2.png" },
  { id: "Ghaf_tree.png", src: "Assets/Ghaf_tree.png" },
  { id: "Fox_2.png", src: "Assets/Fox_2.png" },
  { id: "Orynx.png", src: "Assets/Orynx.png" },
  { id: "Lizard.png", src: "Assets/Lizard.png" },
  { id: "Food.png", src: "Assets/Food.png" },
  { id: "Snow.png", src: "Assets/Snow.png" },
  { id: "Clown_fish.png", src: "Assets/Clown_fish.png" },
  { id: "Penguin.png", src: "Assets/Penguin.png" },
  { id: "Elephant.png", src: "Assets/Elephant.png" },
  { id: "Ocean_wave.png", src: "Assets/Ocean_wave.png" },
  { id: "Ice_surface.png", src: "Assets/Ice_surface.png" },
  { id: "Pine_tree.png", src: "Assets/Pine_tree.png" },
];

var desertBgBitmap = null;
var mainTreeBitmap = null;
var sunBitmap = null;
var bgFadeBitmap = null;
var treeFadeBitmap = null;
var placedBitmaps = {};

var dragGhostEl = document.createElement("img");
dragGhostEl.id = "dragGhost";
document.body.appendChild(dragGhostEl);

function moveDragGhost(clientX, clientY) {
  dragGhostEl.style.left = clientX + "px";
  dragGhostEl.style.top = clientY + "px";
}

function showDragGhost(src, clientX, clientY, widthPx, heightPx) {
  dragGhostEl.src = src;
  dragGhostEl.style.width = widthPx + "px";
  dragGhostEl.style.height = heightPx + "px";
  dragGhostEl.style.display = "block";
  moveDragGhost(clientX, clientY);
}

function hideDragGhost() {
  dragGhostEl.style.display = "none";
  dragGhostEl.src = "";
}

function fitBitmapToBox(bmp, w, h) {
  if (!bmp || !bmp.image || !bmp.image.width) return;

  bmp.scaleX = w / bmp.image.width;
  bmp.scaleY = h / bmp.image.height;
}

function fitBitmapContain(bmp, w, h) {
  if (!bmp || !bmp.image || !bmp.image.width || !bmp.image.height) {
    return null;
  }

  var scale = Math.min(w / bmp.image.width, h / bmp.image.height);

  bmp.scaleX = scale;
  bmp.scaleY = scale;

  return {
    width: bmp.image.width * scale,
    height: bmp.image.height * scale,
  };
}

function updateCardPlacedState(itemId, isPlaced) {
  var card = document.querySelector('.item-card[data-id="' + itemId + '"]');

  if (!card) return;

  if (isPlaced) {
    card.classList.add("is-placed");
  } else {
    card.classList.remove("is-placed");
  }
}

loader.addEventListener("complete", function () {
  desertBgBitmap = new createjs.Bitmap(loader.getResult("bgDry"));
  fitBitmapToBox(desertBgBitmap, CANVAS_W, CANVAS_H);
  bgContainer.addChild(desertBgBitmap);

  mainTreeBitmap = new createjs.Bitmap(loader.getResult("treeDry"));
  mainTreeBitmap.x = CANVAS_W * 0.082;
  mainTreeBitmap.y = CANVAS_H * 0.2;

  fitBitmapToBox(mainTreeBitmap, CANVAS_W * 0.24, CANVAS_H * 0.43);

  bgContainer.addChild(mainTreeBitmap);

  createStage.update();
});

loader.loadManifest(manifest);

var nonLivingList = ["oasis", "rocks", "sand", "mud"];
var livingList = ["ghafTree", "fox", "oryx", "lizard", "desertGrasses"];

var stage = 1;
var isOasisAdded = false;
var addedList = [];

var currentDragItem = null;
var isFromScene = false;
var sceneBitmapRef = null;
var canDropCurrent = false;

function checkAllowed(itemId) {
  if (addedList.indexOf(itemId) !== -1) {
    return false;
  }

  if (stage === 1) {
    if (itemId === "rocks" && !isOasisAdded) {
      return false;
    }

    return nonLivingList.indexOf(itemId) !== -1;
  }

  if (stage === 2) {
    return livingList.indexOf(itemId) !== -1;
  }

  return false;
}

function checkStageProgress() {
  var count = 0;

  for (var i = 0; i < nonLivingList.length; i++) {
    if (addedList.indexOf(nonLivingList[i]) !== -1) {
      count = count + 1;
    }
  }

  if (count === nonLivingList.length) {
    stage = 2;

    questionMsg.innerHTML =
      "Drag the living things<br> which you can find in the desert.";
  } else {
    stage = 1;

    questionMsg.innerHTML =
      "Drag the non-living things <br> which you can find in the desert.";
  }
}

function setupBottomItems() {
  var cards = document.getElementsByClassName("item-card");

  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];

    var itemData = {
      id: card.getAttribute("data-id"),
      img: card.getAttribute("data-img"),
      name: card.getElementsByTagName("span")[0].innerText,
    };

    addCardDragEvent(card, itemData);
  }

  checkArrowButtons();
}

function addCardDragEvent(card, item) {
  card.style.touchAction = "none";

  card.onpointerdown = function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (addedList.indexOf(item.id) !== -1) return;

    e.preventDefault();

    currentDragItem = item;
    isFromScene = false;
    sceneBitmapRef = null;
    canDropCurrent = checkAllowed(item.id);

    var rect = gameCanvas.getBoundingClientRect();

    var ghostW = rect.width * (item.id === "ghafTree" ? 0.24 : 0.085);

    var ghostH = rect.height * (item.id === "ghafTree" ? 0.43 : 0.12);

    showDragGhost("Assets/" + item.img, e.clientX, e.clientY, ghostW, ghostH);

    document.body.style.cursor = canDropCurrent ? "grabbing" : "not-allowed";
  };
}

function startSceneItemDrag(item, bmp, clientX, clientY) {
  if (stage === 2 && nonLivingList.indexOf(item.id) !== -1) {
    return;
  }

  currentDragItem = item;
  isFromScene = true;
  sceneBitmapRef = bmp;
  canDropCurrent = false;

  var rect = gameCanvas.getBoundingClientRect();

  var scaleRatioX = rect.width / CANVAS_W;
  var scaleRatioY = rect.height / CANVAS_H;

  var ghostW = bmp.image.width * bmp.scaleX * scaleRatioX;
  var ghostH = bmp.image.height * bmp.scaleY * scaleRatioY;

  showDragGhost(bmp.image.src, clientX, clientY, ghostW, ghostH);

  document.body.style.cursor = "grabbing";
}

document.addEventListener("pointermove", function (e) {
  if (currentDragItem !== null) {
    moveDragGhost(e.clientX, e.clientY);
  }
});

document.addEventListener("pointerup", function (e) {
  if (currentDragItem === null) return;

  var bottomBarRect = document
    .getElementById("bottomBar")
    .getBoundingClientRect();
  var bgRect = gameCanvas.getBoundingClientRect();

  var inTray =
    e.clientX >= bottomBarRect.left &&
    e.clientX <= bottomBarRect.right &&
    e.clientY >= bottomBarRect.top &&
    e.clientY <= bottomBarRect.bottom;

  var inScene =
    e.clientX >= bgRect.left &&
    e.clientX <= bgRect.right &&
    e.clientY >= bgRect.top &&
    e.clientY <= bgRect.bottom &&
    !inTray;

  if (isFromScene && inTray) {
    removeItemFromScene(currentDragItem.id, sceneBitmapRef);
  } else if (!isFromScene && inScene && canDropCurrent) {
    putItemOnScene(currentDragItem);
  }

  hideDragGhost();

  currentDragItem = null;
  isFromScene = false;
  sceneBitmapRef = null;

  document.body.style.cursor = "default";

  checkArrowButtons();
});

function transitionGroundAndTree(toOasis) {
  var nextBgKey = toOasis ? "bgOasis" : "bgDry";
  var nextTreeKey = toOasis ? "treeOasis" : "treeDry";

  if (bgFadeBitmap) {
    createjs.Tween.removeTweens(bgFadeBitmap);
    bgContainer.removeChild(bgFadeBitmap);
    bgFadeBitmap = null;
  }

  if (treeFadeBitmap) {
    createjs.Tween.removeTweens(treeFadeBitmap);
    bgContainer.removeChild(treeFadeBitmap);
    treeFadeBitmap = null;
  }

  bgFadeBitmap = new createjs.Bitmap(loader.getResult(nextBgKey));
  fitBitmapToBox(bgFadeBitmap, CANVAS_W, CANVAS_H);

  bgFadeBitmap.alpha = 0;
  bgContainer.addChildAt(bgFadeBitmap, 1);

  createjs.Tween.get(bgFadeBitmap)
    .to({ alpha: 1 }, 2000, createjs.Ease.quadInOut)
    .call(function () {
      desertBgBitmap.image = loader.getResult(nextBgKey);

      fitBitmapToBox(desertBgBitmap, CANVAS_W, CANVAS_H);
        
      bgContainer.removeChild(bgFadeBitmap);
      bgFadeBitmap = null;
    });

  treeFadeBitmap = new createjs.Bitmap(loader.getResult(nextTreeKey));

  treeFadeBitmap.x = mainTreeBitmap.x;
  treeFadeBitmap.y = mainTreeBitmap.y;

  fitBitmapToBox(treeFadeBitmap, CANVAS_W * 0.24, CANVAS_H * 0.43);

  treeFadeBitmap.alpha = 0;
  bgContainer.addChild(treeFadeBitmap);

  createjs.Tween.get(treeFadeBitmap)
    .to({ alpha: 1 }, 2000, createjs.Ease.quadInOut)
    .call(function () {
      mainTreeBitmap.image = loader.getResult(nextTreeKey);

      fitBitmapToBox(mainTreeBitmap, CANVAS_W * 0.24, CANVAS_H * 0.43);

      bgContainer.removeChild(treeFadeBitmap);
      treeFadeBitmap = null;
    });
}

function removeItemFromScene(itemId, bmpRef) {
  if (bmpRef) {
    createjs.Tween.removeTweens(bmpRef);
    sceneContainer.removeChild(bmpRef);
  }

  delete placedBitmaps[itemId];

  updateCardPlacedState(itemId, false);

  var index = addedList.indexOf(itemId);

  if (index !== -1) {
    addedList.splice(index, 1);
  }

  if (itemId === "oasis") {
    isOasisAdded = false;

    transitionGroundAndTree(false);

    if (sunBitmap) {
      sceneContainer.removeChild(sunBitmap);
      sunBitmap = null;
    }

    if (placedBitmaps["rocks"]) {
      sceneContainer.removeChild(placedBitmaps["rocks"]);

      delete placedBitmaps["rocks"];

      updateCardPlacedState("rocks", false);

      var rockIndex = addedList.indexOf("rocks");

      if (rockIndex !== -1) {
        addedList.splice(rockIndex, 1);
      }
    }
  }

  checkStageProgress();
}

function createSceneImage(
  item,
  assetKey,
  leftPct,
  topPct,
  widthPct,
  heightPct,
) {
  var imgObj = loader.getResult(assetKey) || assetKey;

  var bmp = new createjs.Bitmap(imgObj);

  var targetX = CANVAS_W * (parseFloat(leftPct) / 100);
  var targetY = CANVAS_H * (parseFloat(topPct) / 100);

  var targetW = CANVAS_W * (parseFloat(widthPct) / 100);
  var targetH = CANVAS_H * (parseFloat(heightPct) / 100);

  if (item.id === "fox" || item.id === "oryx") {
    var fittedSize = fitBitmapContain(bmp, targetW, targetH);

    bmp.x = targetX + (targetW - fittedSize.width) / 2;
    bmp.y = targetY + (targetH - fittedSize.height) / 2;
  } else {
    bmp.x = targetX;
    bmp.y = targetY;

    fitBitmapToBox(bmp, targetW, targetH);
  }

  bmp.cursor = "grab";

  var finalScaleX = bmp.scaleX;
  var finalScaleY = bmp.scaleY;

  bmp.scaleX = finalScaleX * 0.7;
  bmp.scaleY = finalScaleY * 0.7;

  createjs.Tween.get(bmp).to(
    {
      scaleX: finalScaleX,
      scaleY: finalScaleY,
    },
    220,
    createjs.Ease.backOut,
  );

  bmp.on("mousedown", function (evt) {
    var nativeEvt = evt.nativeEvent;

    if (
      nativeEvt &&
      nativeEvt.pointerType === "mouse" &&
      nativeEvt.button !== 0
    ) {
      return;
    }

    var clientX = nativeEvt.touches
      ? nativeEvt.touches[0].clientX
      : nativeEvt.clientX;

    var clientY = nativeEvt.touches
      ? nativeEvt.touches[0].clientY
      : nativeEvt.clientY;

    startSceneItemDrag(item, bmp, clientX, clientY);
  });

  sceneContainer.addChild(bmp);

  placedBitmaps[item.id] = bmp;
  addedList.push(item.id);

  updateCardPlacedState(item.id, true);

  checkStageProgress();
}

function putItemOnScene(item) {
  if (addedList.indexOf(item.id) !== -1) {
    return;
  }

  if (item.id === "oasis") {
    isOasisAdded = true;

    createSceneImage(item, "Oasis.png", "48%", "59%", "27%", "17%");

    sunBitmap = new createjs.Bitmap(loader.getResult("sun"));

    sunBitmap.x = CANVAS_W * 0.29;
    sunBitmap.y = CANVAS_H * 0.15;

    fitBitmapToBox(sunBitmap, CANVAS_W * 0.08, CANVAS_H * 0.12);

    sceneContainer.addChild(sunBitmap);

    transitionGroundAndTree(true);
  } else if (item.id === "rocks") {
    if (isOasisAdded === false) {
      return;
    }

    createSceneImage(
      item,
      "Rocks_hiding_without_lizard1.png",
      "72%",
      "66%",
      "9%",
      "9%",
    );
  } else if (item.id === "sand") {
    createSceneImage(item, "Sand.png", "42%", "68%", "10%", "9%");
  } else if (item.id === "mud") {
    createSceneImage(item, "Mud.png", "35%", "58%", "8%", "8%");
  } else if (item.id === "ghafTree") {
    createSceneImage(item, "Ghaf_tree_OA2.png", "54%", "16%", "24%", "43%");
  } else if (item.id === "fox") {
    createSceneImage(item, "Fox_2.png", "67%", "55%", "9%", "8%");
  } else if (item.id === "oryx") {
    createSceneImage(item, "Orynx.png", "69%", "58%", "12%", "10%");
  } else if (item.id === "lizard") {
    createSceneImage(item, "Lizard.png", "72%", "70%", "5%", "6%");
  } else if (item.id === "desertGrasses") {
    createSceneImage(item, "Food.png", "43%", "62%", "8%", "8%");
  }
}

function checkArrowButtons() {
  var maxScroll = scrollBox.scrollWidth - scrollBox.clientWidth;

  if (scrollBox.scrollLeft <= 1) {
    prevBtn.disabled = true;
  } else {
    prevBtn.disabled = false;
  }

  if (scrollBox.scrollLeft >= maxScroll - 1) {
    nextBtn.disabled = true;
  } else {
    nextBtn.disabled = false;
  }
}

prevBtn.onclick = function () {
  scrollBox.scrollBy({
    left: -scrollBox.clientWidth,
    behavior: "smooth",
  });
};

nextBtn.onclick = function () {
  scrollBox.scrollBy({
    left: scrollBox.clientWidth,
    behavior: "smooth",
  });
};

scrollBox.onscroll = function () {
  checkArrowButtons();
};

scrollBox.addEventListener(
  "wheel",
  function (e) {
    e.preventDefault();

    if (e.deltaY > 0) {
      scrollBox.scrollBy({
        left: 100,
        behavior: "smooth",
      });
    } else {
      scrollBox.scrollBy({
        left: -100,
        behavior: "smooth",
      });
    }
  },
  { passive: false },
);

resetBtn.onclick = function () {
  createjs.Tween.removeAllTweens();

  if (bgFadeBitmap) {
    bgContainer.removeChild(bgFadeBitmap);
    bgFadeBitmap = null;
  }

  if (treeFadeBitmap) {
    bgContainer.removeChild(treeFadeBitmap);
    treeFadeBitmap = null;
  }

  sceneContainer.removeAllChildren();

  placedBitmaps = {};
  sunBitmap = null;

  addedList = [];
  isOasisAdded = false;
  stage = 1;

  var cards = document.getElementsByClassName("item-card");

  for (var i = 0; i < cards.length; i++) {
    cards[i].classList.remove("is-placed");
  }

  if (desertBgBitmap) {
    desertBgBitmap.image = loader.getResult("bgDry");

    fitBitmapToBox(desertBgBitmap, CANVAS_W, CANVAS_H);
  }

  if (mainTreeBitmap) {
    mainTreeBitmap.image = loader.getResult("treeDry");

    fitBitmapToBox(mainTreeBitmap, CANVAS_W * 0.24, CANVAS_H * 0.43);
  }

  checkStageProgress();
};

window.onresize = function () {
  checkArrowButtons();
  createStage.update();
};

setupBottomItems();
checkStageProgress();