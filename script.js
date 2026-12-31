/*
* Huh that's a lot of arrays and hash tables
*
* TODO:
* - make damage on weapons randomized w/ dice
* - make game UI
* - more enemies
* - more weapons
* - things work?
* - make graphics (not very good ones)
* - balance the enemies
* - hub to trade items
* 
* notice to self: when server breaks on computer run this thing : python3 -m http.server 8080
* 
* effect notation: [effect name, effect strength, effect duration, effect chance]
* dice notation: [number of dice, number of sides, modifier]
*/
/*---------------------------------------------------------------------------------*/
/*----------------------------------- VARIABLES -----------------------------------*/
/*---------------------------------------------------------------------------------*/

/*Constant HTML elements*/
const actionBar = document.getElementById("action-bar");
const infoLog = document.getElementById("info-log");


/* Dungeon and loot related variables*/
let currentScene = 'hub-scene';
let selectedBiome = "forest";
let currentDifficulty = 1;
let dungeonStarted = false;
let isAdvancingFloor = false;
let enemyTurnActive = false;
let inventory = [];
let allItems = {
    "fists":{
        type: "close-range",
        class: "fist",
        damage: [1,3,0],
        health: Infinity,
        description: "Painful but necessary",
    },
    "rusted sword": {
        type: "close-range",
        class: "sword",
        damage: [1,4,0],
        health: 5,
        description: "a sword that has seen better days",
    },
    "broken pipe": {
        type: "medium-range",
        class: "sword",
        damage: [1,5,0],
        health: 10,
        description: "sharp, rusty, and makes for a good flute",
    },
    "garbage bag": {
        type: "close-range",
        class: "mace",
        damage: [2,2,1],
        health: 30,
        description: "I wonder what's inside... but don't open it",
    },
    "waste": {
        type: "utility",
        class: "relic",
        damage: [0,0,0],
        health: 5,
        triggerable: false,
        effects: ["hesitation", 1, 1, 0.05],
        description: "makes enemies hesitant to attack you, at the cost of dignity",
    },
    "leaf blade": {
        type: "close-range",
        class: "sword",
        damage: [2,3,0],
        health: 3,
        description: "a sword made of leaves, surprisingly sharp",
    },
    "log": {
        type: "medium-range",
        class: "mace",
        damage: [1,8,0],
        health: 20,
        description: "I sure wouldn't want to get hit by this",
    },
    "mushroom": {
        type: "utility",
        class: "relic",
        damage: [1,1,0],
        health: 3,
        triggerable: true,
        reload: 3,
        effects: ["heal", 2, 0, 1],
        description: "a mysterious mushroom, heals self",
    },
    "berries": {
        type: "utility",
        class: "relic",
        damage: [0,0,0],
        health: 10,
        triggerable: true,
        reload: 5,
        effects: ["poison", 1, 5, 1],
        description: "yummy poisonous berries... \n AOE poison",
    },
    "bricks": {
        type: "long-range",
        class: "throwable",
        damage: [1,5,2],
        health: 15,
        description: "Don't drop this on your foot",
    },
    "ancient relic":{
        type: "utility",
        class: "relic",
        damage: [0,0,0],
        health: Infinity,
        triggerable: false,
        effects: ["evasion",1,Infinity,0.01],
        description: "A mysterious relic, giving you insights on the future"
    },
    "thorn vines":{
        type: "long-range",
        class: "spear",
        damage: [1,8,0],
        health: 3,
        description: "Very good at poking with",
    },
    "slime staff":{
        type: "medium-range",
        class: "relic",
        damage: [1,6,0],
        health: 10,
        triggerable: false,
        description: "A staff covered in green gel",
    }
};

//dungeons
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
        description: "FIREBOLTTTTTTTT!!!!!!!!!!!!! *critical failure* GOSH DANG IT",
        lookscooldescription: "A terrifying figure clad in dark robes, with eyes that glow like embers and a staff crackling with arcane energy." //(T-T)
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
    this.money = 0;
    this.level = 1;
    this.actionPoints = 1;
    this.specialActionPoints = 1;

    //what's equipped (slot name -> item name). The main weapon is the one used to attack.
    this.equipment = {
        "main-weapon": weapon,
        "secondary-weapon": null,
        "range-weapon": null,
        "relic-1": null,
        "relic-2": null,
        "relic-3": null,
    };
    this.relicEffects = {}; //slot name -> the effect entry that slot's relic added to this.effects
    this.cooldowns = {};
}

//equipment slots. Only the slots in unlockedSlots can be used; add to it to unlock more later.

const EQUIPMENT_SLOTS = {
    "main-weapon":      { label: "Main",      kind: "weapon" },
    "secondary-weapon": { label: "Secondary", kind: "weapon" },
    "range-weapon":     { label: "Range",     kind: "weapon" },
    "relic-1":          { label: "Relic",     kind: "relic" },
    "relic-2":          { label: "Relic",     kind: "relic" },
    "relic-3":          { label: "Relic",     kind: "relic" },
};
const unlockedSlots = new Set(["main-weapon", "relic-1"]);

//special action points are earned by skipping your turn, up to this many
const MAX_SPECIAL_ACTION_POINTS = 2;

let player = new Player(1, "squire", "rusted sword");

/*---------------------------------------------------------------------------------*/
/*----------------------------------- FUNCTIONS -----------------------------------*/
/*---------------------------------------------------------------------------------*/


/* RNG functions */

//dice rolls
function diceRoll(number){
    return Math.floor(Math.random() * number) + 1;
}

//give money to player
function giveMoney(level, weight) {
    const amount = diceRoll(Math.max(1, Math.floor(level * weight)));
    player.money = (player.money || 0) + amount;
    logInfo(`You picked up ${amount} coin(s).`);
    return amount;
}

//give thing
function giveItem(name) {
    if (inventory.length >= INVENTORY_COLS * INVENTORY_ROWS) {
        logInfo(`Your inventory is full. You leave the ${name} behind.`);
        return false;
    }
    if (!allItems[name]) console.warn(`giveItem: "${name}" isn't in allItems`);
    inventory.push(name);
    logInfo(`You found: ${name}`);
    return true;
}

//picks an item from that thing [item, weight]
function pickWeighted(table) {
    const total = table.reduce((sum, entry) => sum + entry[1], 0);
    let roll = Math.random() * total;
    for (const [name, weight] of table) {
        roll -= weight;
        if (roll < 0) return name;
    }
    return table[table.length - 1][0];
}

//drops for an enemy
function rollDrops(enemy) {
    for (const [name, chance] of enemy.drops ?? []) {
        // player luck nudges the odds; a chance of 1 always drops
        if (Math.random() >= Math.min(1, chance * (player.luck ?? 1))) continue;
        if (name === "money") {
            giveMoney(enemy.level, enemy.weight);
        } else {
            giveItem(name);
        }
    }
}

//room loot
function collectRoomLoot() {
    const room = dungeon[dungeonLevel];
    if (!room || room[1].length === 0) return;

    const loot = room[1];
    room[1] = []; // emptied so it can never be collected twice
    logInfo("Room cleared! You search it and find:");
    for (const name of loot) giveItem(name);
}

/* Functions for attacking */

//converting range of weapons to number for range
function convertRangeToNumber(weaponType){
    switch(allItems[weaponType]?.type){
        case "close-range":
            return 2;
        case "medium-range":
            return 3;
        case "long-range":
            return 4;
        default:
            return 1.5;
    }
}

//distance between two points
function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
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

/* Some helper functions*/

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

//removes every dead enemy from the enemies array and from the map
function removeDeadEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.health > 0) continue;
        const tile = tiles[e.y]?.[e.x];
        const idx = tile ? tile.contents.indexOf(e) : -1;
        if (idx > -1) tile.contents.splice(idx, 1);
        enemies.splice(i, 1);
        logInfo(`${e.type} was defeated`);
        rollDrops(e);
    }
}

//gaussian > normal?
function gaussianRandom(mean, stdev) {
    const u = 1 - Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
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
    currentScene = scene;
    el.classList.remove('hidden');
    if (scene === "inventory-scene") drawInventory();
}


/* Actions */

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

//gets the player ready for a new run. Keeps what they own (equipment, money, xp).
function resetPlayerForRun() {
    player.health = player.maxHealth;
    player.actionPoints = 1;
    player.specialActionPoints = 1;
    player.x = 0;
    player.y = 0;
    player.cooldowns = {};
    //drop temporary effects, but keep the ones equipped relics are giving
    player.effects = Object.values(player.relicEffects);
}

//leave the dungeon and reset the run
function exitDungeon() {
    dungeonStarted = false;
    currentDifficulty = 1;
    dungeonLevel = 0;
    generateDungeon();
    enemies = [];
    resetPlayerForRun();
    changeScene("hub-scene");
}

//uses an item
function useItem(source) {
    if (player.actionPoints <= 0 || enemyTurnActive) return;

    const fromSlot = player.equipment[source] !== undefined;
    const slot = fromSlot ? source : null;
    const name = fromSlot ? player.equipment[source] : source;
    if (!name) return;

    //relics recharge instead of being used up
    if (slot) {
        const turnsLeft = player.cooldowns[name] ?? 0;
        if (turnsLeft > 0) {
            logInfo(`The ${name} is recharging (${turnsLeft} more turn${turnsLeft === 1 ? "" : "s"}).`);
            return;
        }
    }

    switch (name) {
        case "health-potion":
            healPlayer(diceRoll(10) + 5);
            logInfo('You used a Health Potion and restored some health.');
        break;
        case "mana-potion":
            player.mana = diceRoll(10);
            logInfo('You used a Mana Potion and restored your mana.');
        break;
        case "mushroom":
            healPlayer(diceRoll(5) + 2);
            logInfo('You ate a Mushroom and restored some health.');
        break;
        case "berries": {
            let poisoned = 0;
            for (const enemy of enemies) {
                if (distance(player.x, player.y, enemy.x, enemy.y) <= 1.5) {
                    // copy the effect so every enemy gets its own countdown
                    enemy.effects.push([...allItems["berries"].effects]);
                    poisoned++;
                }
            }
            if (poisoned === 0) {
                logInfo('No enemies are close enough to poison.');
                return; // nothing happened, so no cooldown and no action spent
            }
            logInfo(`You scatter the berries and poison ${poisoned} enemies.`);
        break;
        }
        default:
            logInfo(`${name} isn't implemented yet`);
            return;
    }

    if (slot) player.cooldowns[name] = allItems[name].reload ?? 0;
    player.actionPoints--;
    dungeonIntroBar();
}

//counting i think
function tickCooldowns() {
    for (const name in player.cooldowns) {
        if (--player.cooldowns[name] <= 0) delete player.cooldowns[name];
    }
}

//the obvious
function healPlayer(amount) {
    player.health = Math.min(player.maxHealth, player.health + amount);
}

//passive relics
function applyPassiveRelics() {
    for (const relic of player.relics) {
        if (relic.type === "passive") {
            // apply the passive effect here
            switch (relic.name) {
                case "waste":
                    player.effects.push([relic.effects]);
                break;
                case "ancient relic":
                    player.effects.push([relic.effects]);
                break;
            }
        }
    }
}


//poison ticks at the start of each enemy turn: effect is [name, strength, turnsLeft, chance]
function tickPoison() {
    for (const enemy of enemies) {
        for (let i = enemy.effects.length - 1; i >= 0; i--) {
            const effect = enemy.effects[i];
            if (effect[0] !== "poison") continue;
            enemy.health -= effect[1];
            logInfo(`${enemy.type} takes ${effect[1]} poison damage`);
            effect[2]--;
            if (effect[2] <= 0) enemy.effects.splice(i, 1);
        }
    }
}


//the actions you can do
function performAction(action) {
    if (player.specialActionPoints <= 0) {
        logInfo('You have no special action points left.');
        return;
    }
    const room = dungeon[dungeonLevel];
    if (!room) {
        logInfo('There is nothing more to do here.');
        return;
    }

    switch (action) {
        case "scan-room":
            logInfo('You see ' + allRoomTypes[room[0]].description);
        break;
        case "dig-for-treasure":
            if (diceRoll(20) === 20) {
                logInfo('You dig for treasure and find a hidden treasure chest!');
                // anything this kind of room can contain, rarer items less likely
                giveItem(pickWeighted(allRoomTypes[room[0]].loot));
            } else {
                logInfo('You dig for treasure but found nothing.');
            }
        break;
        default:
            logInfo(`Action "${action}" is not implemented yet`);
            return; // don't spend a point on something that did nothing
    }
    player.specialActionPoints--;
    dungeonIntroBar();
}

/* Enemies */

//constructor for enemies
function Enemy(type,level, faction){
    this.type = type;
    this.level = level;
    this.faction = faction;

    //from the other object
    this.biome = allEnemyTypes[type].biome;
    if(level > 1){
        this.health = allEnemyTypes[type].health * (2 * (level-1));
        this.damage = allEnemyTypes[type].damage;
        this.attack = level * 2;
        this.weight = allEnemyTypes[type].weight * (2 * (level-1));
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

//skipping your turn is the only way to earn a special action point
function skipTurn() {
    enemyTurn(true);
}

async function enemyTurn(skipped = false){
    if (enemyTurnActive || isAdvancingFloor || !dungeonStarted) return;
    enemyTurnActive = true;

    try {
        //make action bar not actioning
        actionBar.classList.remove("attack-selection-open");
        actionBar.textContent = "";
        actionBar.innerHTML = "ENEMY TURN";
        tickPoison();
        removeDeadEnemies();

        await sleep(500);
        await enemyAttack();
    } finally {
        enemyTurnActive = false;
        player.actionPoints = 1;
        if (skipped) {
            player.specialActionPoints = Math.min(MAX_SPECIAL_ACTION_POINTS, player.specialActionPoints + 1);
        }
        tickCooldowns();
    }

    //back to normal, unless the player died, left, or the floor changed meanwhile
    if (player.health > 0 && !isAdvancingFloor && currentScene === "dungeon-scene" && dungeonStarted) {
        dungeonIntroBar();
        drawMap(ctx,true);
    }
}

/* Dungeon Generation */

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
    let numberOfRooms = Math.max(1, Math.round(gaussianRandom(10, 3)));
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
    let numberOfEnemies = Math.max(1, Math.round(gaussianRandom(1 + (currentDifficulty * 0.2), 1.2)));

    // collect every free floor tile once
    const freeTiles = tiles.flat().filter(t => t.class === "floor" && t.contents.length === 0);

    for(let i = 0; i < numberOfEnemies && freeTiles.length > 0; i++){
        const type  = enemyPool[Math.floor(Math.random() * enemyPool.length)];
        const level = Math.max(1, Math.round(gaussianRandom(1 + (currentDifficulty * 0.1), 1)));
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

//builds a walled, empty rectangle with the spawn just inside the left wall.
//Handy for big maps, since the camera follows the player.
function makeOpenRoom(width, height) {
    const rows = [];
    for (let y = 0; y < height; y++) {
        const row = [];
        for (let x = 0; x < width; x++) {
            const edge = x === 0 || y === 0 || x === width - 1 || y === height - 1;
            row.push(edge ? "w" : "0");
        }
        rows.push(row);
    }
    rows[Math.floor(height / 2)][1] = "s";
    return rows;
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
            ["e","e","e","e","w","0","0","0","0","w","0","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","w","0","0","w","w","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","0","0","0","0","s","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","w","0","0","w","w","w","e","e","e"],
            ["e","e","e","e","w","0","0","0","0","w","w","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","w","w","w","w","w","w","w","w","w","e","e","e","e"],
        ],
    ],
    
];
//uncomment to add a big forest room to the pool:
//premadeLayouts[0].push(makeOpenRoom(30, 18));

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

//how many tile rows the camera shows. The width shows as many columns as fit.
const VIEW_ROWS = 9;

//the camera is always centred on the player, so the map itself can be any size
function getLayout(canvas) {
    const rows = tiles.length;
    const cols = Math.max(...tiles.map(r => r.length));
    const tileSize = Math.max(1, Math.floor(canvas.height / VIEW_ROWS));
    //pixel position of tile (0, 0): shifted so the player's tile lands in the middle
    const offsetX = Math.floor((canvas.width - tileSize) / 2) - player.x * tileSize;
    const offsetY = Math.floor((canvas.height - tileSize) / 2) - player.y * tileSize;
    return { rows, cols, tileSize, offsetX, offsetY };
}

function drawMap(ctx,includeRange = false) {
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { rows, tileSize, offsetX, offsetY } = getLayout(canvas);

    //only draw the tiles that can actually be on screen
    const firstRow = Math.max(0, Math.floor(-offsetY / tileSize));
    const lastRow = Math.min(rows - 1, Math.floor((canvas.height - offsetY) / tileSize));
    const firstCol = Math.max(0, Math.floor(-offsetX / tileSize));
    const lastCol = Math.floor((canvas.width - offsetX) / tileSize);

    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;

    for (let i = firstRow; i <= lastRow; i++) {
        for (let j = firstCol; j <= Math.min(lastCol, tiles[i].length - 1); j++) {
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

/* Sequence Actions */

//start dungeon
function startDungeon(){
    enemies = [];
    dungeonStarted = false;
    resizeCanvas(map);
    generateMap(dungeonType);
    //testing (code here so you can see the enemy and no error)
    //forceSpawnEnemy(11, 3, "Slime", 100, []);

    generateEnemiesForDungeon();
    drawMap(ctx,true);
    updateInfoLog();
    dungeonStarted = true;
}

//move to next floor
async function advanceToNextFloor(){
    if(isAdvancingFloor || !dungeonStarted) return;
    isAdvancingFloor = true;
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "FLOOR CLEARED";
    collectRoomLoot();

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

/* Dungeon Action Bar */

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
    <button onclick="skipTurn();">5. Skip Turn</button>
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

    //highlight enemies that can be attacked (only looking at tiles near the player)
    sctx.fillStyle = "rgba(0, 255, 0, 0.5)";
    const rowStart = Math.max(0, Math.floor(player.y - range));
    const rowEnd = Math.min(tiles.length - 1, Math.ceil(player.y + range));
    for (let i = rowStart; i <= rowEnd; i++) {
        const colStart = Math.max(0, Math.floor(player.x - range));
        const colEnd = Math.min(tiles[i].length - 1, Math.ceil(player.x + range));
        for (let j = colStart; j <= colEnd; j++) {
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

//the items menu:
function itemsBar(){
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "";

    const usable = getEquippedRelics().filter(r => allItems[r.name].triggerable);
    const relicButtons = usable.length
        ? usable.map(r => {
            const turnsLeft = player.cooldowns[r.name] ?? 0;
            return turnsLeft > 0
                ? `<button disabled style="opacity:0.4;cursor:not-allowed;">${r.name} (${turnsLeft})</button>`
                : `<button onclick="useItem('${r.slot}')">${r.name}</button>`;
        }).join("")
        : `<p>No usable relics equipped.</p>`;

    actionBar.innerHTML = `
    <div class = "action-bar-row">${relicButtons}</div>
    <div class = "action-bar-row">
    <button onclick="useItem('health-potion')">Health Potion</button>
    <button onclick="useItem('mana-potion')">Mana Potion</button>
    </div>
    <button onclick="dungeonIntroBar()" id="back-button" style="top: 10px; left: 10px;">Back</button>`;
}

function actionsBar(){
    actionBar.classList.remove("attack-selection-open");
    actionBar.textContent = "";
    actionBar.innerHTML = `
    <div class = "action-bar-row">
    <button onclick="performAction('scan-room')">Scan room</button>
    <button onclick="performAction('dig-for-treasure')">Dig for treasure</button>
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

/* Inventory and equipment (clod) */
const inventoryCanvas = document.getElementById("inventory-canvas");
const inventoryCtx = inventoryCanvas.getContext("2d");
const INVENTORY_COLS = 6;
const INVENTORY_ROWS = 5;

//where the grid was last drawn, so clicks can be turned back into slot numbers
let inventoryLayout = { cell: 0, gap: 6, startX: 0, startY: 0 };
let inventoryHoverIndex = -1;

//what kind of slot an item fits in: "weapon", "relic", or null (can't be equipped)
function getItemKind(name) {
    const item = allItems[name];
    if (!item) return null;
    if (item.class === "relic") return "relic";
    if (item.type?.endsWith("-range")) return "weapon";
    return null;
}

//every relic the player currently has equipped, with the slot it's in
function getEquippedRelics() {
    return Object.entries(player.equipment)
        .filter(([slot, name]) => name && EQUIPMENT_SLOTS[slot].kind === "relic")
        .map(([slot, name]) => ({ slot, name }));
}

//slots an item may go in, best first
function candidateSlots(name) {
    if (getItemKind(name) === "relic") return ["relic-1", "relic-2", "relic-3"];
    return allItems[name].type === "long-range"
        ? ["range-weapon", "main-weapon", "secondary-weapon"]
        : ["main-weapon", "secondary-weapon"];
}

//changes the weapon the player actually attacks with
function setMainWeapon(name) {
    player.weapon = name;
    player.weaponData = allItems[name];
    player.damage = allItems[name].damage;
    player.range = convertRangeToNumber(name);
}

//puts an item in a slot and applies what it does
function applyEquipment(slot, name) {
    player.equipment[slot] = name;
    if (slot === "main-weapon") setMainWeapon(name);
    if (EQUIPMENT_SLOTS[slot].kind === "relic" && allItems[name].effects && !allItems[name].triggerable) {
        const effect = [...allItems[name].effects];
        player.effects.push(effect);
        player.relicEffects[slot] = effect;
    }
}

//empties a slot and undoes what the item did
function removeEquipment(slot) {
    const effect = player.relicEffects[slot];
    if (effect) {
        const idx = player.effects.indexOf(effect);
        if (idx > -1) player.effects.splice(idx, 1);
        delete player.relicEffects[slot];
    }
    player.equipment[slot] = null;
}

//equips inventory[index]; returns a message to show the player
function equipFromInventory(index) {
    const name = inventory[index];
    if (!name) return "";
    if (!getItemKind(name)) return `${name} can't be equipped.`;

    const slots = candidateSlots(name).filter(s => unlockedSlots.has(s));
    if (slots.length === 0) return `You have no unlocked slot for ${name}.`;

    //prefer an empty slot, otherwise swap with the first one
    const slot = slots.find(s => !player.equipment[s]) ?? slots[0];
    const previous = player.equipment[slot];

    if (previous) {
        removeEquipment(slot);
        inventory[index] = previous; //swap: the old item takes this inventory spot
    } else {
        inventory.splice(index, 1);
    }
    applyEquipment(slot, name);

    return previous
        ? `Equipped ${name}. ${previous} went back to your inventory.`
        : `Equipped ${name}.`;
}

//takes an item out of a slot and back into the inventory
function unequipSlot(slot) {
    if (!unlockedSlots.has(slot)) return "That slot is locked.";
    const name = player.equipment[slot];
    if (!name) return "That slot is empty.";
    if (slot === "main-weapon") return "You can't go into the dungeon empty-handed. Equip another weapon to swap.";
    if (inventory.length >= INVENTORY_COLS * INVENTORY_ROWS) return "Your inventory is full.";

    removeEquipment(slot);
    inventory.push(name);
    return `Unequipped ${name}.`;
}

//one-line description shown when hovering an item
function describeItem(name) {
    const item = allItems[name];
    if (!item) return name;
    let stats = "";
    if (item.triggerable) stats += ` (recharges in ${item.reload ?? 0} turns)`;
    if (item.type?.endsWith("-range")) {
        const d = item.damage;
        stats = ` (${d[0]}d${d[1]}${d[2] >= 0 ? "+" : "-"}${Math.abs(d[2])}, ${item.type})`;
    }
    return `${name}${stats}: ${item.description}`;
}

function setInventoryMessage(text) {
    let el = document.getElementById("inventory-message");
    if (!el) {
        el = document.createElement("div");
        el.id = "inventory-message";
        document.getElementById("equipment-panel").appendChild(el);
    }
    el.style.cssText = "color:white;font:14px Arial,sans-serif;min-height:3em;";
    el.textContent = text;
}

//fills in the equipment slots next to the inventory
function updateEquipmentUI() {
    document.querySelectorAll(".equipment-slot").forEach(el => {
        const slot = el.dataset.slot;
        const def = EQUIPMENT_SLOTS[slot];
        if (!def) return;
        const locked = !unlockedSlots.has(slot);
        el.classList.toggle("locked", locked);
        el.innerHTML = `<span class="slot-label">${def.label}</span>` + (locked
            ? `<span class="lock-icon"></span>`
            : `<span class="slot-item">${player.equipment[slot] ?? "Empty"}</span>`);
    });
}

function drawInventory() {
    resizeCanvas(inventoryCanvas); // must run while the scene is visible
    const w = inventoryCanvas.width;
    const h = inventoryCanvas.height;
    const gap = 6;

    const cell = Math.max(1, Math.floor(Math.min(
        (w - gap * (INVENTORY_COLS + 1)) / INVENTORY_COLS,
        (h - gap * (INVENTORY_ROWS + 1)) / INVENTORY_ROWS
    )));
    const gridW = cell * INVENTORY_COLS + gap * (INVENTORY_COLS - 1);
    const gridH = cell * INVENTORY_ROWS + gap * (INVENTORY_ROWS - 1);
    const startX = Math.floor((w - gridW) / 2);
    const startY = Math.floor((h - gridH) / 2);
    inventoryLayout = { cell, gap, startX, startY };

    inventoryCtx.clearRect(0, 0, w, h);
    inventoryCtx.lineWidth = 1;
    inventoryCtx.font = "12px Arial";
    inventoryCtx.textAlign = "center";
    inventoryCtx.textBaseline = "middle";

    for (let r = 0; r < INVENTORY_ROWS; r++) {
        for (let c = 0; c < INVENTORY_COLS; c++) {
            const x = startX + c * (cell + gap);
            const y = startY + r * (cell + gap);
            const item = inventory[r * INVENTORY_COLS + c];

            inventoryCtx.fillStyle = "#111";
            inventoryCtx.fillRect(x, y, cell, cell);
            //items that can be equipped get a green border
            inventoryCtx.strokeStyle = item && getItemKind(item) ? "#7c7" : "white";
            inventoryCtx.strokeRect(x + 0.5, y + 0.5, cell, cell);

            if (item) {
                inventoryCtx.fillStyle = "white";
                inventoryCtx.fillText(item, x + cell / 2, y + cell / 2, cell - 4);
            }
        }
    }

    updateEquipmentUI();
}

//turns a mouse event on the inventory canvas into an inventory index (-1 if it's not on a slot)
function getInventoryIndexAt(e) {
    const rect = inventoryCanvas.getBoundingClientRect();
    const { cell, gap, startX, startY } = inventoryLayout;
    //clientLeft/clientTop are the canvas border, which getBoundingClientRect includes
    const x = (e.clientX - rect.left - inventoryCanvas.clientLeft) * inventoryCanvas.width / inventoryCanvas.clientWidth - startX;
    const y = (e.clientY - rect.top - inventoryCanvas.clientTop) * inventoryCanvas.height / inventoryCanvas.clientHeight - startY;
    if (x < 0 || y < 0 || cell <= 0) return -1;

    const step = cell + gap;
    const c = Math.floor(x / step);
    const r = Math.floor(y / step);
    if (c >= INVENTORY_COLS || r >= INVENTORY_ROWS) return -1;
    if (x % step > cell || y % step > cell) return -1; //in the gap between slots
    return r * INVENTORY_COLS + c;
}

inventoryCanvas.addEventListener("click", (e) => {
    const index = getInventoryIndexAt(e);
    if (index < 0 || !inventory[index]) return;
    const message = equipFromInventory(index);
    drawInventory();
    setInventoryMessage(message);
});

inventoryCanvas.addEventListener("mousemove", (e) => {
    const index = getInventoryIndexAt(e);
    if (index === inventoryHoverIndex) return;
    inventoryHoverIndex = index;
    setInventoryMessage(inventory[index] ? describeItem(inventory[index]) : "");
});

inventoryCanvas.addEventListener("mouseleave", () => {
    inventoryHoverIndex = -1;
});

//clicking an equipped slot puts the item back in the inventory
document.getElementById("equipment-panel")?.addEventListener("click", (e) => {
    const slotEl = e.target.closest(".equipment-slot");
    if (!slotEl) return;
    const message = unequipSlot(slotEl.dataset.slot);
    drawInventory();
    setInventoryMessage(message);
});

window.addEventListener("resize", () => {
    if (currentScene === "inventory-scene") drawInventory();
});

//changes secondary bar to show action points and bonus action points
let lastSecondaryBarHTML = "";
function updateSecondaryBar() {
    const secondaryBar = document.getElementById("secondary-bar");
    if (!secondaryBar) return;

    const d = allItems[player.weapon].damage;
    const modifier = `${d[2] >= 0 ? "+" : "-"} ${Math.abs(d[2])}`;
    const html = `
            <div id = "secondary-bar-row"><div id="action-points" class = "secondary-bar-item" >Action Points: ${player.actionPoints}</div><div id="bonus-action-points" class = "secondary-bar-item">Special Action Points: ${player.specialActionPoints}</div></div>
            <div id = "secondary-bar-row"><div id="health" class = "secondary-bar-item">Health: ${Math.max(0, player.health)}</div><div id="attack" class = "secondary-bar-item">Weapon Damage: ${d[0]}d${d[1]} ${modifier}</div></div>
        `;

    //only touch the DOM when something actually changed (this runs every frame)
    if (html === lastSecondaryBarHTML) return;
    lastSecondaryBarHTML = html;
    secondaryBar.innerHTML = html;
}
updateSecondaryBar();

generateDungeon("forest");

//give testing relic
inventory.push("mushroom");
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
                player.health = player.maxHealth;
                break;
            }

            if (enemies.length === 0) {
                if (dungeonLevel >= dungeon.length - 1) {
                    collectRoomLoot();
                    logInfo("You have reached the final floor of the dungeon.");
                    actionBar.classList.remove("attack-selection-open");
                    actionBar.textContent = "DUNGEON CLEARED";
                    dungeonStarted = false; // stops this check repeating every frame
                    break;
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
