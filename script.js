/*
* Huh that's a lot of arrays and hash tables
*
* TODO:
* - make damage on weapons randomized w/ dice
* - make game UI
* - more enemies
* - more weapons
* - things work
* 
* notice to self: when server breaks on computer run this thing : python3 -m http.server 8080
* 
* effect notation: [effect name, effect strength, effect duration, effect chance]
* dice notation: [number of dice, number of sides, modifier]
*/
/* variables */

//html elements
const actionBar = document.getElementById("action-bar");
const infoLog = document.getElementById("info-log");


//dungeon and loot
let currentScene = 'hub-scene';
let selectedBiome = "forest";
let currentDifficulty = 1;
let dungeonStarted = false;
let isAdvancingFloor = false;
let enemyTurnActive = false;
let inventory = [];
let allItems = {
    "rusted sword": {
        type: "close-range",
        class: "sword",
        damage: [1,4,0],
        health: 5,
        reload: 2,
        description: "a sword that has seen better days",
    },
    "broken pipe": {
        type: "medium-range",
        class: "sword",
        damage: [1,5,0],
        health: 10,
        reload: 2,
        description: "sharp, rusty, and makes for a good flute",
    },
    "garbage bag": {
        type: "close-range",
        class: "mace",
        damage: [1,2,0],
        health: 30,
        reload: 4,
        description: "I wonder what's inside... but don't open it",
    },
    "waste": {
        type: "utility",
        class: "utility",
        damage: [1,1,0],
        health: 5,
        reload: 3,
        effects: ["hesitation", 1, 1, 0.05],
        description: "makes enemies hesitant to attack you, at the cost of dignity",
    },
    "leaf blade": {
        type: "close-range",
        class: "sword",
        damage: [2,3,0],
        health: 3,
        reload: 2,
        description: "a sword made of leaves, surprisingly sharp",
    },
    "log": {
        type: "medium-range",
        class: "mace",
        damage: [1,8,0],
        health: 20,
        reload: 5,
        description: "I sure wouldn't want to get hit by this",
    },
    "mushroom": {
        type: "utility",
        class: "utility",
        damage: [1,1,1],
        health: 3,
        reload: 1,
        effects: ["heal", 2, 0, 1],
        description: "a mysterious mushroom, heals self",
    },
    "berries": {
        type: "utility",
        class: "utility",
        damage: [0,0,0],
        health: 10,
        reload: 1,
        effects: ["poison", 1, 5, 1],
        description: "yummy poisonous berries...",
    },
    "bricks": {
        type: "long-range",
        class: "throwable",
        damage: [1,5,2],
        health: 15,
        reload: 2,
        description: "Don't drop this on your foot",
    },
    "ancient relic":{
        type: "utility",
        class: "utility",
        damage: [0,0,0],
        health: Infinity,
        reload: 0,
        effects: ["evasion",0.01,1,0],
        description: "A mysterious relic, giving you insights on the future"
    },
    "thorn vines":{
        type: "long-range",
        class: "spear",
        damage: [1,8,0],
        health: 3,
        reload: 3,
        description: "Very good at poking with",
    }
};


//converting range of weapons to number for range
function convertRangeToNumber(weaponType){
    switch(allItems[weaponType]?.type){
        case "close-range":
            return 3;
        case "medium-range":
            return 4;
        case "long-range":
            return 8;
        default:
            return 2;
    }
}


let dungeon = [];
let dungeonType = "forest";
let dungeonLevel = 0;
let allRoomTypes = {
    "forest-normal":{
        class: "forest",
        description: "a normal forest room with typical loot",
        weight: 20,
        loot: [["leaf blade", 0.01], ["log", 0.02], ["mushroom", 0.08], ["berries", 0.06]],
    },
    "forest-ruins":{
        class: "forest",
        description: "ruins of an ancient forest settlement, filled with artifacts and, maybe, hidden dangers and secrets",
        weight: 1,
        loot: [["bricks",0.07],["ancient relic",0.002],["thorn vines",0.006]],
    },
    "sewers-normal":{
        class: "sewers",
        description: "a normal sewers intersection, with plenty of... what is that?",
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
        damage: [1,3,0],
        range: 1.5,
        health: 5,
        weight: 1,
        drops: [["money",1],["slime staff",0.001]],
        description: "The classic blob of gelatinous goo, which comes in one color and one color only: Invisible!"
    },
    "Awakened Shrub":{
        biome: "forest",
        damage: [1,4,-1],
        range: 1.5,
        health: 10,
        weight: 2,
        drops: [["money",1]],
        description: "A sentient shrub (or so according to a DnD website I found)",
    },
    "basic soldier": {
        range: 1.5,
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
    "baoism": {
        biome: "Kanto", 
        damage: [1,20,-20],
        emotionalDamage: [5,20,0],
        range: 1.5,
        health: 1,
        weight: -5,
        drops: [["Daoism relic",0.01]],
        description: "I think i stepped on something"
    },
};
let enemyPool = [];

//player
let allArchetypes = {
    "squire": {
        health: 100,
        attack: 1,
        defense: 5,
        luck: 1,
    },
    "knight": {
        health: 150,
        attack: 2,
        defense: 10,
        luck: 1,
    },
    "archer": {
        health: 80,
        attack: 1,
        defense: 3,
        luck: 1,
    },
    "assassin": {
        health: 70,
        attack: 2.5,
        defense: 2,
        luck: 0.9,
    },
    "wizard": {
        health: 60,
        attack: 2,
        defense: 1,
        luck: 1.1,
    },
    "warlock": {
        health: 90,
        attack: 4,
        defense: 1,
        luck: 1.0,
    },
};

function Player(level, archetype, weapon) {
    this.level = level;
    this.archetype = archetype;
    this.weapon = weapon;
    this.weaponData = allItems[weapon];
    this.faction = "player";
    this.type = "Player";

    const stats = allArchetypes[archetype];
    this.maxHealth = stats.health;
    this.health = stats.health;
    this.damage = this.weaponData.damage;
    this.attack = stats.attack;
    this.range = convertRangeToNumber(weapon);
    this.defense = stats.defense;
    this.luck = stats.luck;

    this.effects = [];
    this.x = 0;
    this.y = 0;
    this.experience = 0;
    this.actionPoints = 1;
    this.bonusActionPoints = 1;
}

let player = new Player(1, "squire", "rusted sword");
/* functions */

//utiltiy functions

//dice rolls
function diceRoll(number){
    return Math.floor(Math.random() * number) + 1;
}

//distance between two points
function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
}

//add something to info log
function logInfo(message) {
    infoLog.textContent += `\n\n${message}`;
    infoLog.scrollTop = infoLog.scrollHeight;
}

//sleep
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

//effect helpers
function isInvisible(entity) {
    return entity.effects.some(e => e[0] === "Invisible");
}

//finds an enemy on a tile (row i, column j)
function getEnemyAt(i, j) {
    return tiles[i]?.[j]?.contents.find(c => c.faction === "enemy");
}

//same, but ignores invisible enemies (the player can't target what they can't see)
function getVisibleEnemyAt(i, j) {
    const e = getEnemyAt(i, j);
    return e && !isInvisible(e) ? e : undefined;
}

//removes every dead enemy from the enemies array and from the map
function removeDeadEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        // written this way so NaN health also counts as dead, while Infinity stays alive
        if (e.health > 0) continue;
        const tile = tiles[e.y]?.[e.x];
        const idx = tile ? tile.contents.indexOf(e) : -1;
        if (idx > -1) tile.contents.splice(idx, 1);
        enemies.splice(i, 1);
        logInfo(`${e.type} was defeated`);
    }
}

//actions
//returns true if an attack happened
function dealDamage(reciever, sender){
    //out of range: enemies walk toward their target, everyone else does nothing
    if (distance(sender.x, sender.y, reciever.x, reciever.y) > sender.range) {
        if (sender.faction === "enemy") {
            enemyPathfinding(sender, reciever);
        }
        return false;
    }

    let damage;
    if (Array.isArray(sender.damage)) {
        //dice damage
        damage = 0;
        for (let i = 0; i < sender.damage[0]; i++) {
            damage += diceRoll(sender.damage[1]);
        }
        damage += sender.damage[2] ?? 0;
    } else {
        damage = sender.damage;
    }
    const finalDamage = Math.max(0, Math.round(damage * (sender.attack ?? 1)));
    reciever.health -= finalDamage;
    logInfo(`${sender.type} dealt ${finalDamage} damage to ${reciever.type}`);

    if (sender.onTakeDamage) {
        sender.onTakeDamage(reciever);
    }
    if (reciever.onTakeDamage) {
        reciever.onTakeDamage(sender);
    }

    if (reciever.faction === "enemy") {
        removeDeadEnemies();
    }
    return true;
}

//enemy pathfinding (credit to copilot cuz i lack the braincells)
function enemyPathfinding(enemy, target) {
    const directions = [
        [-1, -1], [0, -1], [1, -1],
        [-1, 0],            [1, 0],
        [-1, 1],  [0, 1],  [1, 1],
    ];
    const isWalkable = (x, y) => {
        const tile = tiles[y]?.[x];
        return tile && (tile.class === "floor" || tile.class === "spawn") &&
            (x === enemy.x && y === enemy.y || tile.contents.length === 0);
    };
    const queue = [{ x: enemy.x, y: enemy.y, firstStep: null }];
    const visited = new Set([`${enemy.x},${enemy.y}`]);

    for (let index = 0; index < queue.length; index++) {
        const current = queue[index];
        for (const [stepX, stepY] of directions) {
            const x = current.x + stepX;
            const y = current.y + stepY;
            const key = `${x},${y}`;
            if (visited.has(key) || !isWalkable(x, y)) continue;

            if (stepX !== 0 && stepY !== 0 &&
                (!isWalkable(current.x + stepX, current.y) ||
                 !isWalkable(current.x, current.y + stepY))) continue;

            visited.add(key);
            const firstStep = current.firstStep || { x, y };
            if (distance(x, y, target.x, target.y) <= enemy.range) {
                const currentTile = tiles[enemy.y][enemy.x];
                const enemyIndex = currentTile.contents.indexOf(enemy);
                if (enemyIndex > -1) currentTile.contents.splice(enemyIndex, 1);
                tiles[firstStep.y][firstStep.x].contents.push(enemy);
                enemy.x = firstStep.x;
                enemy.y = firstStep.y;
                return;
            }

            queue.push({ x, y, firstStep });
        }
    }
}


//gaussian > normal?
function gaussianRandom(mean, stdev) {
    const u = 1 - Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
}


//move da player
function movePlayer(direction) {
    if (player.actionPoints <= 0 || enemyTurnActive) return;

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
            const playerIndex = currentTile.contents.indexOf(player);
            if (playerIndex > -1) {
                currentTile.contents.splice(playerIndex, 1);
            }

            // Move player to new tile
            targetTile.contents.push(player);
            player.x = newX;
            player.y = newY;

            drawMap(ctx,true);
            player.actionPoints--;
            dungeonIntroBar();
        }
    }
}

//change scene
function changeScene(scene) {
    document.querySelectorAll('.scene').forEach(el => el.classList.add('hidden'));
    let el = document.getElementById(scene);

    //there's no death scene in the html yet, so make one
    if (!el && scene === "death-scene") {
        el = document.createElement("div");
        el.id = "death-scene";
        el.className = "scene";
        el.style.cssText = "background:black;color:white;width:100%;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;font-family:Arial,sans-serif;font-size:48px;";
        el.innerHTML = `YOU DIED<button onclick="location.reload()" style="font-size:20px;padding:10px 20px;cursor:pointer;">Try again</button>`;
        document.body.appendChild(el);
    }
    if (!el) {
        console.error(`changeScene: no element with id "${scene}"`);
        return;
    }
    el.classList.remove('hidden');
    currentScene = scene;
}

//leave the dungeon and reset the run
function exitDungeon() {
    dungeonStarted = false;
    currentDifficulty = 1;
    enemies = [];
    player = new Player(1, "squire", "rusted sword");
    changeScene("hub-scene");
}

//use item
function useItem(name){
    logInfo(`${name} isn't implemented yet`);
}

//enemy stuff


//constructor for enemies
function Enemy(type,level, faction){
    this.type = type;
    this.level = level;
    this.faction = faction;

    //from the other object
    this.biome = allEnemyTypes[type].biome;
    if(level > 1){
        this.health = allEnemyTypes[type].health * (3 * (level-1));
        this.damage = allEnemyTypes[type].damage;
        this.attack = level*3;
        this.weight = allEnemyTypes[type].weight * (3 * (level-1));
        this.range = allEnemyTypes[type].range + (0.1 * (level-1));
    }
    else{
        this.health = allEnemyTypes[type].health;
        this.damage = allEnemyTypes[type].damage;
        this.attack = 1;
        this.weight = allEnemyTypes[type].weight;
        this.range = allEnemyTypes[type].range;
    }
    
    this.drops = allEnemyTypes[type].drops;
    this.attackEffects = allEnemyTypes[type].attackEffects;

    //some other things
    this.effects = [];
    this.x = 0;
    this.y = 0;

}

//enemy turns
async function enemyAttack() {
    const attackingEnemies = [...enemies];
    for (let i = 0; i < attackingEnemies.length; i++) {
        const enemy = attackingEnemies[i];
        if (!dungeonStarted) break;
        if (!enemies.includes(enemy)) continue; //died mid-turn

        dealDamage(player, enemy);
        drawMap(ctx, true); //show movement as it happens

        if (player.health <= 0) break;
        if (i < attackingEnemies.length - 1) {
            await sleep(1000);
        }
    }
}


//dungeon generation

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
        currentRoom.push(roomSubClass);
        
        //loot generation
        let loot = [];
        for(let k = 0;k < allRoomTypes[roomSubClass].loot.length;k++){
            let selectedLoot = allRoomTypes[roomSubClass].loot[k];
            //if user gets lucky
            if(Math.random()<= selectedLoot[1]){
                loot.push(selectedLoot[0]);
            }
        }
        currentRoom.push(loot);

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
        const newEnemy = new Enemy(type, level, "enemy");

        // pick a random free tile and remove it so enemies don't stack
        const idx = Math.floor(Math.random() * freeTiles.length);
        const tile = freeTiles.splice(idx, 1)[0];
        newEnemy.x = tile.x;
        newEnemy.y = tile.y;
        tile.contents.push(newEnemy);
        enemies.push(newEnemy);
    }
    console.log(enemies.length)
}

//force spawns enemies at any tile(for secrets and testings)
function forceSpawnEnemy(x, y, type, level, effects = []) {
    const tile = tiles[y][x];
    const newEnemy = new Enemy(type, level, "enemy");
    newEnemy.x = x;
    newEnemy.y = y;
    newEnemy.effects = effects;
    tile.contents.push(newEnemy);
    enemies.push(newEnemy);
}

//dungeon map
let dungeonLayout = [];
let premadeLayouts = [
    [//forest layouts
        [
            ["e","e","e","e","w","w","w","w","w","w","w","w","w","w","e","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","w","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","s","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","w","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","w","w","w","w","w","w","w","w","w","e","e","e","e"],
        ],
        [
            ["e","e","e","e","w","w","w","w","w","w","w","w","w","w","e","e","e","e"],
            ["e","e","e","e","w","0","0","w","0","w","0","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","0","0","w","0","w","0","0","0","w","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","s","w","e","e","e"],
            ["e","e","e","e","w","0","0","w","0","w","0","0","0","w","w","e","e","e"],
            ["e","e","e","e","w","0","0","w","0","w","0","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","w","w","w","w","w","w","w","w","w","e","e","e","e"],
        ],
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

function generateMap(dungeonType) {
    let layoutNumber;
    switch(dungeonType){
        case "forest":
            layoutNumber = 0;
        break;
        default:
            layoutNumber = 0;
    }
    const layout = premadeLayouts[layoutNumber][Math.floor(Math.random() * premadeLayouts[layoutNumber].length)];
    const rows = layout.length;

    tiles = [];
    ctx.clearRect(0, 0, map.width, map.height);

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
                tiles[i][j].contents.push(player);
            }
        }
    }
}

//things to do with drawing the map

function getLayout(canvas) {
    const rows = tiles.length;
    const cols = Math.max(...tiles.map(r => r.length));
    const tileSize = Math.floor(Math.min(canvas.width / cols, canvas.height / rows));
    const offsetX = Math.floor((canvas.width - tileSize * cols) / 2);
    const offsetY = Math.floor((canvas.height - tileSize * rows) / 2);
    return { rows, cols, tileSize, offsetX, offsetY };
}

function drawMap(ctx,includeRange = false) {
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { rows, tileSize, offsetX, offsetY } = getLayout(canvas);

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

            //drawing the contents of the tile (enemies and player)
            for (const c of tile.contents) {
                switch (c.faction) {
                    case "enemy":
                        ctx.fillStyle = "red";
                        break;
                    case "player":
                        ctx.fillStyle = "yellow";
                        break;
                    default:
                        ctx.fillStyle = "white";
                }
                if (isInvisible(c)) {
                    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
                }
                ctx.fillRect(x + tileSize * 0.25, y + tileSize * 0.25, tileSize * 0.5, tileSize * 0.5);
            }
        }
    }

    //draw player range if that thing is yes
    if (includeRange) {
        ctx.fillStyle = "rgba(255, 0, 0, 0.1)";
        ctx.beginPath();
        ctx.arc(player.x * tileSize + offsetX + tileSize / 2, player.y * tileSize + offsetY + tileSize / 2, player.range * tileSize, 0, 2 * Math.PI);
        ctx.fill();
    }
}

//actions in the action bar

function startDungeon(){
    enemies = [];
    dungeonStarted = false;
    resizeCanvas(map);
    generateMap(dungeonType);
    //testing (code here so you can see the enemy and no error)
    //forceSpawnEnemy(10, 4, "baoism", 1, []);

    generateEnemiesForDungeon();
    drawMap(ctx,true);
    updateInfoLog();
    dungeonStarted = true;
}

async function advanceToNextFloor(){
    if(isAdvancingFloor || !dungeonStarted) return;
    isAdvancingFloor = true;
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "FLOOR CLEARED";

    try {
        await sleep(5000);
        //player may have left the dungeon while we waited
        if (currentScene !== "dungeon-scene") return;
        currentDifficulty++;
        player.actionPoints = 1;
        startDungeon();
        dungeonIntroBar();
        logInfo(`You descend to floor ${currentDifficulty}. Difficulty increased.`);
        dungeonLevel++;
    } finally {
        isAdvancingFloor = false;
    }
}

//action log
function updateInfoLog() {
    infoLog.textContent = "";
    infoLog.scrollTop = infoLog.scrollHeight;
    let logText = [];
    for(let i = 0;i < enemies.length;i++){
        if(!isInvisible(enemies[i])){
            logText.push(`${enemies[i].type} (Level ${enemies[i].level})`);
        }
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
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row"><button onclick="attackEnemyBar();">1. Attack</button>
    <button onclick = "itemsBar();">2. Items</button>
    <button onclick = "actionsBar();">3. Special Actions</button></div>
    <div class = "action-bar-row"><button onclick="movePlayerBar();">4. Move</button>
    <button onclick="enemyTurn();">5. Skip Turn</button>
    <button onclick="exitDungeon();">6. Exit dungeon</button></div>`;
}

function attackEnemyBar() {
    actionBar.classList.add("attack-selection-open");
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row selection-header"><button onclick="dungeonIntroBar()" id = "back-button" style = "top: 10px; left: 10px;">Back</button></div>
    <div class = "action-bar-row selection-header"><p style = "font-size: 15px;position: absolute; top: 10px;">Click on an enemy to attack.</p></div>
    <div id = "attack-selection-container">
        <div id = "display-enemy-info">
            <div id = "enemy-info-name">Hover over an enemy to inspect it.</div>
            <div class = "enemy-info-grid">
                <div class = "enemy-info-stat">Level <span id = "enemy-info-level"></span></div>
                <div class = "enemy-info-stat">Health <span id = "enemy-info-health"></span></div>
                <div class = "enemy-info-stat">Damage <span id = "enemy-info-damage"></span></div>
                <div class = "enemy-info-stat">Range <span id = "enemy-info-range"></span></div>
            </div>
            <div id = "enemy-info-description"></div>
        </div>
    </div>`;

    const selectionCanvas = document.createElement("canvas");
    selectionCanvas.id = "attack-selection-canvas";
    const selectionContainer = document.getElementById("attack-selection-container");
    const enemyInfoName = document.getElementById("enemy-info-name");
    const enemyInfoLevel = document.getElementById("enemy-info-level");
    const enemyInfoHealth = document.getElementById("enemy-info-health");
    const enemyInfoDamage = document.getElementById("enemy-info-damage");
    const enemyInfoRange = document.getElementById("enemy-info-range");
    const enemyInfoDescription = document.getElementById("enemy-info-description");
    selectionContainer.appendChild(selectionCanvas);
    resizeCanvas(selectionCanvas);

    const sctx = selectionCanvas.getContext("2d");
    drawMap(sctx);

    const { tileSize, offsetX, offsetY } = getLayout(selectionCanvas);
    const range = player.range;

    //drawing player range
    sctx.fillStyle = "rgba(255, 0, 0, 0.3)";
    sctx.beginPath();
    sctx.arc(player.x * tileSize + offsetX + tileSize / 2, player.y * tileSize + offsetY + tileSize / 2, range * tileSize, 0, 2 * Math.PI);
    sctx.fill();

    //highlight enemies that can be attacked
    sctx.fillStyle = "rgba(0, 255, 0, 0.5)";
    for (let i = 0; i < tiles.length; i++) {
        for (let j = 0; j < tiles[i].length; j++) {
            if (getVisibleEnemyAt(i, j) && distance(player.x, player.y, j, i) <= range) {
                sctx.fillRect(offsetX + j * tileSize, offsetY + i * tileSize, tileSize, tileSize);
            }
        }
    }

    function getEnemyAtPointer(e) {
        const rect = selectionCanvas.getBoundingClientRect();
        const canvasX = (e.clientX - rect.left) * selectionCanvas.width / rect.width;
        const canvasY = (e.clientY - rect.top) * selectionCanvas.height / rect.height;
        const j = Math.floor((canvasX - offsetX) / tileSize);
        const i = Math.floor((canvasY - offsetY) / tileSize);
        return getVisibleEnemyAt(i, j) ?? null;
    }

    function clearEnemyInfo() {
        enemyInfoName.textContent = "Hover over an enemy to inspect it.";
        enemyInfoLevel.textContent = "";
        enemyInfoHealth.textContent = "";
        enemyInfoDamage.textContent = "";
        enemyInfoRange.textContent = "";
        enemyInfoDescription.textContent = "";
    }

    selectionCanvas.addEventListener("mousemove", (e) => {
        const target = getEnemyAtPointer(e);
        if (!target) {
            clearEnemyInfo();
            return;
        }

        const damage = Array.isArray(target.damage)
            ? `${target.damage[0]}d${target.damage[1]}${target.damage[2] >= 0 ? " + " : " - "}${Math.abs(target.damage[2])}`
            : target.damage;
        enemyInfoName.textContent = target.type;
        enemyInfoLevel.textContent = target.level;
        enemyInfoHealth.textContent = target.health;
        enemyInfoDamage.textContent = target.attack + "(" + damage + ")";
        enemyInfoRange.textContent = target.range;
        enemyInfoDescription.textContent = allEnemyTypes[target.type].description || "";
    });

    selectionCanvas.addEventListener("mouseleave", clearEnemyInfo);

    // Pick an enemy by clicking its tile.
    selectionCanvas.addEventListener("click", (e) => {
        if (player.actionPoints <= 0 || enemyTurnActive) return;
        const target = getEnemyAtPointer(e);
        if (target && distance(player.x, player.y, target.x, target.y) <= range) {
            dealDamage(target, player);
            drawMap(ctx,true);
            player.actionPoints--;
            updateSecondaryBar();
        }
    });
}

function itemsBar(){
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row"><button onclick="useItem('health-potion')">Health Potion</button>
    <button onclick = "useItem('mana-potion')">Mana Potion</button></div>
    <div class = "action-bar-row"><button onclick="useItem('antidote')">Antidote</button>
    <button onclick = "useItem('elixir')">Elixir</button></div>
    <button onclick = "dungeonIntroBar()" id = "back-button" style = "top: 10px; left: 10px;">Back</button>`;
}

function actionsBar(){
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row">
    <button onclick="logInfo('You see ' + allRoomTypes[dungeon[dungeonLevel][0]].description);">Scan room</button>
    </div>
    <button onclick = "dungeonIntroBar()" id = "back-button" style = "top: 10px; left: 10px;">Back</button>`;
}

function movePlayerBar(){
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row"><button onclick="movePlayer('up')">Up</button>
    <button onclick="movePlayer('right')">Right</button></div>
    <div class = "action-bar-row"><button onclick="movePlayer('left')">Left</button>
    <button onclick="movePlayer('down')">Down</button></div>
    <button onclick="dungeonIntroBar()" id = "back-button" style = "top: 10px; left: 10px;">Back</button>`;
}

async function enemyTurn(){
    //don't start a second turn on top of one that's running, or while changing floors
    if (enemyTurnActive || isAdvancingFloor || !dungeonStarted) return;
    enemyTurnActive = true;

    try {
        //make action bar not actioning
        actionBar.classList.remove("attack-selection-open");
        actionBar.textContent = "";
        actionBar.innerHTML = "ENEMY TURN";
        removeDeadEnemies();

        await sleep(500);
        await enemyAttack();
    } finally {
        enemyTurnActive = false;
        player.actionPoints = 1; //refill only once the enemies are done
    }

    //back to normal, unless the player died, left, or the floor changed meanwhile
    if (player.health > 0 && !isAdvancingFloor && currentScene === "dungeon-scene" && dungeonStarted) {
        dungeonIntroBar();
        drawMap(ctx,true);
    }
}

//idk

//changes secondary bar to show action points and bonus action points
let lastSecondaryBarHTML = "";
function updateSecondaryBar() {
    const secondaryBar = document.getElementById("secondary-bar");
    if (!secondaryBar) return;

    const d = allItems[player.weapon].damage;
    const modifier = `${d[2] >= 0 ? "+" : "-"} ${Math.abs(d[2])}`;
    const html = `
            <div id = "secondary-bar-row"><div id="action-points" class = "secondary-bar-item" >Action Points: ${player.actionPoints}</div><div id="bonus-action-points" class = "secondary-bar-item">Bonus Action Points: ${player.bonusActionPoints}</div></div>
            <div id = "secondary-bar-row"><div id="health" class = "secondary-bar-item">Health: ${Math.max(0, player.health)}</div><div id="attack" class = "secondary-bar-item">Weapon Damage: ${d[0]}d${d[1]} ${modifier}</div></div>
        `;

    //only touch the DOM when something actually changed (this runs every frame)
    if (html === lastSecondaryBarHTML) return;
    lastSecondaryBarHTML = html;
    secondaryBar.innerHTML = html;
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

            if (!dungeonStarted || isAdvancingFloor) break;

            if (player.health <= 0) {
                changeScene("death-scene");
                break;
            }

            if (enemies.length === 0) {
                if (dungeonLevel >= dungeon.length - 1) {
                    logInfo("You have reached the final floor of the dungeon.");
                    changeScene("dungeon-end");
                    return;
                }
                advanceToNextFloor();
                break;
            }

            if (player.actionPoints <= 0 && !enemyTurnActive) {
                enemyTurn();
            }
        break;
    }
}
draw();
