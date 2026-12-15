/*
* Huh that's a lot of arrays and hash tables
*
* TODO:
* - make damage on weapons randomized w/ dice
* - make game UI
* - more enemies
* - more weapons
* - things work
*/
/* variables */

//html elements
const actionBar = document.getElementById("action-bar");


//dungeon and loot
let currentScene = 'hub-scene';
let selectedBiome = "forest";
let currentDifficulty = 1;
let inventory = [];
let allItems = {
    "rusted sword": {
        type: "close-range",
        class: "sword",
        damage: 3,
        health: 5,
        reload: 2,
        description: "a sword that has seen better days",
    },
    "broken pipe": {
        type: "medium-range",
        class: "sword",
        damage: 5,
        health: 10,
        reload: 2,
        description: "sharp, rusty, and makes for a good flute",
    },
    "garbage bag": {
        type: "close-range",
        class: "mace",
        damage: 2,
        health: 30,
        reload: 4,
        description: "I wonder what's inside... but don't open it",
    },
    "waste": {
        type: "utility",
        class: "utility",
        damage: 1,
        health: 5,
        reload: 3,
        effects: ["hesitation", 0.05, 1, 1],
        description: "makes enemies hesitant to attack you, at the cost of dignity",
    },
    "leaf blade": {
        type: "close-range",
        class: "sword",
        damage: 12,
        health: 3,
        reload: 2,
        description: "a sword made of leaves, surprisingly sharp",
    },
    "log": {
        type: "medium-range",
        class: "mace",
        damage: 8,
        health: 20,
        reload: 5,
        description: "I sure wouldn't want to get hit by this",
    },
    "mushroom": {
        type: "utility",
        class: "utility",
        damage: 1,
        health: 3,
        reload: 1,
        effects: ["heal", 2, 0],
        description: "a mysterious mushroom, heals self",
    },
    "berries": {
        type: "utility",
        class: "utility",
        damage: 0,
        health: 10,
        reload: 1,
        effects: ["poison", 1, 5, 1],
        description: "yummy poisonous berries...",
    },
    "bricks": {
        type: "long-range",
        class: "throwable",
        damage: 5,
        health: 15,
        reload: 2,
        description: "Don't drop this on your foot",
    },
    "ancient relic":{
        type: "utility",
        class: "utility",
        damage: 0,
        health: Infinity,
        reload: 0,
        effects: ["evasion",0.01,1,0],
        description: "A mysterious relic, giving you insights on the future"
    },
    "thorn vines":{
        type: "long-range",
        class: "spear",
        damage: 10,
        health: 3,
        reload: 3,
        description: "Very good at poking with",
    }
};

//converting range of weapons to number for range
function convertRangeToNumber(weaponType){
    let range = allItems[weaponType].range;
    switch(range){
        case "close-range":
            return 3;
        case "medium-range":
            return 4;
        case "long-range":
            return 8;
        default:
            return 3;
    }
}


let dungeon = [];
let dungeonType = "forest";
let allRoomTypes = {
    "forest-normal":{
        class: "forest",
        weight: 20,
        loot: [["leaf blade", 0.01], ["log", 0.02], ["mushroom", 0.08], ["berries", 0.06]],
    },
    "forest-ruins":{
        class: "forest",
        weight: 1,
        loot: [["bricks",0.07],["ancient relic",0.002],["thorn vines",0.006]],
    },
    "sewers-normal":{
        class: "sewers",
        weight: 15,
        loot: [["broken pipe", 0.04], ["garbage bag", 0.018], ["waste", 0.002]],
    },

};
let roomPool = [];

//enemies
let enemies = [];
let allEnemyTypes = {
    "Slime": {
        biome: "forest",
        damage: 1,
        health: 5,
        weight: 1,
        drops: [["money",1],["slime staff",0.0001]],
        description: "The classic blob of gelatinous goo, which comes in one color and one color only: Invisible!"
    },
    "Awakened Shrub":{
        biome: "forest",
        damage: [1,4,-1],
        health: 10,
        weight: 2,
        drops: [["money",1]],
        description: "A sentient shrub",
    },
    "basic soldier": {

    },
    "goblin": {

    },
    "orc": {

    },
    "wyvren": {

    },
    "dragon": {

    },
    "hell hound": {

    },
    "giant ape": {

    },
    "golem(s)": {

    },
};
let enemyPool = [];

//player
let allArchetypes = {
    "squire": {
        health: 100,
        attack: 10,
        defense: 5,
        luck: 1,
    },
    "knight": {
        health: 150,
        attack: 15,
        defense: 10,
        luck: 1,
    },
    "archer": {
        health: 80,
        attack: 20,
        defense: 3,
        luck: 1,
    },
    "assassin": {
        health: 70,
        attack: 25,
        defense: 2,
        luck: 0.9,
    },
    "wizard": {
        health: 60,
        attack: 30,
        defense: 1,
        luck: 1.1,
    },
    "warlock": {
        health: 90,
        attack: 40,
        defense: 1,
        luck: 1.0,
    },
};
let player = {
    archetype: "squire",
    health: 100,
    weapon: "rusted sword",
    defense: 5,
    level: 1,
    luck: 1,
    x: 0,
    y: 0,
    experience: 0,
    actionPoints: 1,
    bonusActionPoints: 1,
};
/* functions */

//dice rolls
function diceRoll(number){
    return Math.floor(Math.random() * number) + 1;
}

//distance between two points
function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
}

//actions
function dealDamage(reciever, sender){
    //set damage check
    if(!sender.damage.length){
        reciever.health -= sender.damage;
    }else{
        //dice damage
        let totalDamage = 0;
        for(let i = 0;i < sender.damage[0];i++){
            totalDamage += diceRoll(sender.damage[1]);
        }
        reciever.health -= totalDamage;
        reciever.health += sender.damage[2];
    }
    if(sender.onTakeDamage){
        sender.onTakeDamage(reciever);
    }
    if(reciever.onTakeDamage){
        reciever.onTakeDamage(sender);
    }
}

//enemy constructor
function Enemy(type,level){
    this.type = type;
    this.level = level;
    
    //from the other object
    this.biome = allEnemyTypes[type].biome;
    this.health = allEnemyTypes[type].health;
    this.damage = allEnemyTypes[type].damage;
    this.weight = allEnemyTypes[type].weight;
    this.drops = allEnemyTypes[type].drops;
    this.attackEffects = allEnemyTypes[type].attackEffects;

    //some other things
    this.effects = [];

}

//enemy turns
function enemyAttack(){
    for(let i = 0;i < enemies.length;i++){
        dealDamage(player, enemies[i])
    }
}

//gaussian > normal?
function gaussianRandom(mean, stdev) {
    const u = 1 - Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
}

//fill room pool with all rooms based on weight
function fillPools(dungeonClass) {
    roomPool = [];
    enemyPool = [];
    for (const roomType in allRoomTypes) {
        if(allRoomTypes[roomType].class == dungeonClass){
            const weight = allRoomTypes[roomType].weight;
            for (let i = 0; i < weight; i++) {
                roomPool.push(roomType);
            }
        }else{
            continue;
        }
    }
    for (const enemyType in allEnemyTypes){
        if(allEnemyTypes[enemyType].biome == dungeonClass){
            const weight = allEnemyTypes[enemyType].weight;
            for(let i = 0;i < weight; i++){
                enemyPool.push(enemyType);
            }
        }
    }
}
fillPools(selectedBiome);

//make dungeon
function generateDungeon() {
    let numberOfRooms = Math.round(gaussianRandom(10, 3));
    //fill the dungeon with rooms based on the number of rooms
    dungeon = [];
    for (let i = 0; i < numberOfRooms; i++) {
        //push loot and enemies into dungeon rooms/dungeon
        let currentRoom = [];
        //deciding subclass of current room
        let roomSubClass = roomPool[Math.floor(Math.random() * roomPool.length)];
        
        //loot generation
        let loot = [];
        for(let i = 0;i < allRoomTypes[roomSubClass].loot.length;i++){
            let selectedLoot = allRoomTypes[roomSubClass].loot[i];
            //if user gets lucky
            if(Math.random()<= selectedLoot[1]){
                loot.push(selectedLoot[0]);
            }
        }
        currentRoom.push(loot);

        //enemy generation
        dungeon.push(currentRoom);
    }
}

//generate enemies for the dungeon
function generateEnemiesForDungeon(){
    let numberOfEnemies = Math.max(1, Math.round(gaussianRandom(currentDifficulty, 1.5)));

    // collect every free floor tile once
    const freeTiles = tiles.flat().filter(t => t.class === "floor" && t.contents.length === 0);

    for(let i = 0; i < numberOfEnemies && freeTiles.length > 0; i++){
        const type  = enemyPool[Math.floor(Math.random() * enemyPool.length)];
        const level = Math.max(1, Math.round(gaussianRandom(currentDifficulty, 1)));
        const newEnemy = new Enemy(type, level);

        // pick a random free tile and remove it so enemies don't stack
        const idx = Math.floor(Math.random() * freeTiles.length);
        const tile = freeTiles.splice(idx, 1)[0];
        tile.contents.push("enemy", i); // store index of enemy for reference
        enemies.push(newEnemy);
    }
    console.log(enemies.length)
}

//dungeon map
let dungeonLayout = [];
let premadeLayouts = [
    [
        ["w","w","w","w","w","w","w","w","w","w","e"],
        ["w","0","0","0","0","0","0","0","0","w","e"],
        ["w","0","0","0","0","0","0","0","0","w","w"],
        ["w","0","0","0","0","0","0","0","0","s","w"],
        ["w","0","0","0","0","0","0","0","0","w","w"],
        ["w","0","0","0","0","0","0","0","0","w","e"],
        ["w","w","w","w","w","w","w","w","w","w","e"],
    ],
];

const map = document.getElementById("canvas-map");
const ctx = map.getContext("2d");

const allTiles = {
    "w": { 
        class: "wall",
        color: "#3D3D3D" 
    },
    "0": {
        class: "floor",
        color: "grey" 
    },
    "s": {
        class: "spawn",
        color: "grey" 
    },
    "e": { 
        class: "empty",
        color: "black"
    },
}

let tiles = [];
function Tile(x,y,type){
    this.x = x;
    this.y = y;
    this.type = type;
    this.class = allTiles[type].class;
    this.contents = [];
}

function resizeCanvas(canvas) {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}

function generateMap() {
    const layout = premadeLayouts[Math.floor(Math.random() * premadeLayouts.length)];
    const rows = layout.length;
    const cols = Math.max(...layout.map(r => r.length));
    const tileSize = Math.floor(Math.min(map.width / cols, map.height / rows));
    const offsetX = Math.floor((map.width - tileSize * cols) / 2);
    const offsetY = Math.floor((map.height - tileSize * rows) / 2);

    tiles = [];                       // reset, otherwise tiles pile up on every call
    ctx.clearRect(0, 0, map.width, map.height);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;

    for (let i = 0; i < rows; i++) {
        const tileRow = [];
        for (let j = 0; j < layout[i].length; j++) {
            const t = new Tile(j, i, layout[i][j]);
            tileRow.push(t);
        }
        tiles.push(tileRow);
    }

    //setting player
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < layout[i].length; j++) {
            if (layout[i][j] === "s") {
                player.x = j;
                player.y = i;
                tiles[i][j].contents.push("player");
            }
        }
    }
}

function drawMap(ctx) {
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const rows = tiles.length;
    const cols = Math.max(...tiles.map(r => r.length));
    const tileSize = Math.floor(Math.min(canvas.width / cols, canvas.height / rows));
    const offsetX = Math.floor((canvas.width - tileSize * cols) / 2);
    const offsetY = Math.floor((canvas.height - tileSize * rows) / 2);

    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < tiles[i].length; j++) {
            const tile = tiles[i][j];
            const x = offsetX + j * tileSize;
            const y = offsetY + i * tileSize;

            ctx.fillStyle = allTiles[tile.type].color;
            ctx.fillRect(x, y, tileSize, tileSize);
            ctx.strokeRect(x + 0.5, y + 0.5, tileSize, tileSize);

            for (const c of tile.contents) {
                if (c == "enemy") {
                    ctx.fillStyle = "red";
                    ctx.fillRect(x + tileSize * 0.25, y + tileSize * 0.25, tileSize * 0.5, tileSize * 0.5);
                }else if (c == "player") {
                    ctx.fillStyle = "yellow";
                    ctx.fillRect(x + tileSize * 0.25, y + tileSize * 0.25, tileSize * 0.5, tileSize * 0.5);
                }
            }
        }
    }
}

function startDungeon(){
    enemies = [];
    resizeCanvas(map);
    generateMap();
    generateEnemiesForDungeon();
    drawMap(ctx);
    updateInfoLog();
}

//action log
const infoLog = document.getElementById("info-log");
function updateInfoLog() {
    infoLog.textContent = "";
    let logText = [];
    for(let i = 0;i < enemies.length;i++){
        logText.push(`${enemies[i].type} (Level ${enemies[i].level})`);
    }
    infoLog.textContent = logText.join("\n\n");
}

//dungeon intro
function dungeonIntro(){
    setTimeout(()=>{
        dungeonIntroBar();
        startDungeon();
    },2000)
}
function dungeonIntroBar(){
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row"><button onclick="attackEnemyBar();">1. Attack</button>
    <button>2. Inventory</button>
    <button>3. Actions</button></div>
    <div class = "action-bar-row"><button onclick="movePlayerBar();">4. Move</button>
    <button>5. Skip Turn</button>
    <button>6. Exit dungeon</button></div>`;
}

function getLayout(canvas) {
    const rows = tiles.length;
    const cols = Math.max(...tiles.map(r => r.length));
    const tileSize = Math.floor(Math.min(canvas.width / cols, canvas.height / rows));
    const offsetX = Math.floor((canvas.width - tileSize * cols) / 2);
    const offsetY = Math.floor((canvas.height - tileSize * rows) / 2);
    return { rows, cols, tileSize, offsetX, offsetY };
}

function attackEnemyBar() {
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row"><button onclick="dungeonIntroBar()" id = "back-button" style = "top: 10px; left: 10px;">Back</button></div>
    <div class = "action-bar-row"><p style = "font-size: 15px;position: absolute; top: 10px;">Click on an enemy to target it.</p></div>`;

    const selectionCanvas = document.createElement("canvas");
    selectionCanvas.id = "attack-selection-canvas";
    actionBar.appendChild(selectionCanvas);        // attach FIRST
    resizeCanvas(selectionCanvas);                 // now clientWidth/Height are real

    const sctx = selectionCanvas.getContext("2d");
    drawMap(sctx);

    //drawing player range
    const range = convertRangeToNumber(player.weapon);
    sctx.fillStyle = "rgba(255, 0, 0, 0.3)";
    sctx.beginPath();
    sctx.arc(player.x * getLayout(selectionCanvas).tileSize + getLayout(selectionCanvas).offsetX + getLayout(selectionCanvas).tileSize / 2, player.y * getLayout(selectionCanvas).tileSize + getLayout(selectionCanvas).offsetY + getLayout(selectionCanvas).tileSize / 2, range * getLayout(selectionCanvas).tileSize, 0, 2 * Math.PI);
    sctx.fill();

    const { tileSize, offsetX, offsetY } = getLayout(selectionCanvas);
    sctx.fillStyle = "rgba(0, 255, 0, 0.5)";
    for (let i = 0; i < tiles.length; i++) {
        for (let j = 0; j < tiles[i].length; j++) {
            if (tiles[i][j].contents.includes("enemy") && distance(player.x, player.y, j, i) <= convertRangeToNumber(player.weapon)) {
                sctx.fillRect(offsetX + j * tileSize, offsetY + i * tileSize, tileSize, tileSize);
            }
        }
    }

    // pick an enemy by clicking its tile
    selectionCanvas.addEventListener("click", (e) => {
        const rect = selectionCanvas.getBoundingClientRect();
        const j = Math.floor((e.clientX - rect.left - offsetX) / tileSize);
        const i = Math.floor((e.clientY - rect.top - offsetY) / tileSize);
        if (tiles[i]?.[j]?.contents.includes("enemy")&&distance(player.x, player.y, j, i) <= convertRangeToNumber(player.weapon)) {
            console.log("selected enemy at", j, i);   // attack logic goes here
        }
    });
}

function movePlayerBar(){
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row"><button onclick="movePlayer('up')">Up</button>
    <button onclick="movePlayer('right')">Right</button></div>
    <div class = "action-bar-row"><button onclick="movePlayer('left')">Left</button>
    <button onclick="movePlayer('down')">Down</button></div>
    <button onclick="dungeonIntroBar()" id = "back-button" style = "top: 10px; left: 10px;">Back</button>`;
}

//move da player
function movePlayer(direction) {
    let dx = 0;
    let dy = 0;

    switch (direction) {
        case "up":
            dy = -1;
            break;
        case "down":
            dy = 1;
            break;
        case "left":
            dx = -1;
            break;
        case "right":
            dx = 1;
            break;
    }

    const newX = player.x + dx;
    const newY = player.y + dy;

    if (newY >= 0 && newY < tiles.length && newX >= 0 && newX < tiles[newY].length) {
        const targetTile = tiles[newY][newX];
        if (targetTile.class === "floor" || targetTile.class === "spawn") {
            if (targetTile.contents.length > 0) {
                return; //no trampling other people, not nice
            }
            // Remove player from current tile
            const currentTile = tiles[player.y][player.x];
            const playerIndex = currentTile.contents.indexOf("player");
            if (playerIndex > -1) {
                currentTile.contents.splice(playerIndex, 1);
            }

            // Move player to new tile
            targetTile.contents.push("player");
            player.x = newX;
            player.y = newY;

            drawMap(ctx);
            player.actionPoints--;
            dungeonIntroBar();
        }
    }
}

//change scene
function changeScene(scene) {
    document.querySelectorAll('.scene').forEach(el => el.classList.add('hidden'));
    document.getElementById(scene).classList.remove('hidden');
    currentScene = scene;
}


//changes secondary bar to show action points and bonus action points
function updateSecondaryBar() {
    const secondaryBar = document.getElementById("secondary-bar");
    if (secondaryBar) {
        secondaryBar.innerHTML = `
            <div id = "secondary-bar-row"><div id="action-points" class = "secondary-bar-item" >Action Points: ${player.actionPoints}</div><div id="bonus-action-points" class = "secondary-bar-item">Bonus Action Points: ${player.bonusActionPoints}</div></div>
            <div id = "secondary-bar-row"><div id="health" class = "secondary-bar-item">Health: ${player.health}</div><div id="attack" class = "secondary-bar-item">Damage: ${allItems[player.weapon]?.damage || 0}</div></div>
        `;
    }
}
updateSecondaryBar();

generateDungeon("forest");
function draw(){
    requestAnimationFrame(draw);
    switch(currentScene){
        case "hub-scene":
        break;
        case "dungeon-scene":
            updateSecondaryBar();

            if(player.actionPoints <= 0){

            }
        break;
    }
}
draw();
