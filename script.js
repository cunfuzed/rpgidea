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
const secondaryBar = document.getElementById("secondary-bar");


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
    "health-potion": {
        type: "utility",
        class: "consumable",
        damage: [0,0,0],
        health: 1,
        description: "Restores health by d10+5 points",
    },
    "mana-potion": {
        type: "utility",
        class: "consumable",
        damage: [0,0,0],
        health: 1,
        description: "Restores mana by d10 points",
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

//how far each weapon type reaches, in tiles. Anything not listed here reaches 1.5.
const RANGE_BY_TYPE = { "close-range": 2, "medium-range": 3, "long-range": 4 };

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
        armor: 0,
        weight: 1,
        drops: [["money",1],["slime staff",0.001]],
        description: "The classic blob of gelatinous goo, which comes in one color and one color only: Invisible!"
    },
    "Awakened Shrub":{
        biome: "forest",
        damage: [1,4,-1],
        range: 1.5,
        health: 10,
        armor: 0,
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
        defense: 0.1,
        luck: 1.3,
        description: "A novice warrior, learning the basics of combat and survival.",
    },
    "knight": {
        health: 130,
        attack: 1.2,
        defense: 0.4,
        luck: 1,
        description: "A heavily armored warrior, excelling in defense and close combat.",
    },
    "archer": {
        health: 80,
        attack: 1,
        defense: 0.01,
        luck: 1,
        description: "A skilled archer, adept at ranged combat and precision strikes.",
    },
    "rogue": {
        health: 70,
        attack: 1.5,
        defense: 0.05,
        luck: 0.9,
        description: "A stealthy thief, excelling in precision and surprise attacks.",
    },
    "wizard": {
        health: 60,
        attack: 1.2,
        defense: 0.02,
        luck: 1.1,
        description: "A disciple of arcane magic, wielding powerful spells and mystical knowledge.",
    },
    "warlock": {
        health: 80,
        attack: 2,
        defense: 0.05,
        luck: 1.0,
        description: "A master of magic, wielding even more powerful spells",
    },
    "barbarian": {
        health: 120,
        attack: 1,
        defense: 0.05,
        luck: 0.8,
        description: "A fierce warrior, relies on his rage to overpower opponents in combat.",
    },
};//no autofill, we are NOT adding the cleric. EVER.

//copies an archetype's stats onto a player (used when creating one and when changing archetype)
function applyArchetypeStats(entity) {
    const stats = allArchetypes[entity.archetype];
    entity.maxHealth = stats.health;
    entity.health = stats.health;
    entity.attack = stats.attack;
    entity.defense = stats.defense;
    entity.luck = stats.luck;
}

//changes the weapon an entity attacks with (and the damage and range that come with it)
function setMainWeapon(entity, name) {
    entity.weapon = name;
    entity.weaponData = allItems[name];
    entity.damage = allItems[name].damage;
    entity.range = convertRangeToNumber(name);
}

function Player(level, archetype, weapon) {
    this.level = level;
    this.archetype = archetype;
    this.faction = "player";
    this.type = "Player";
    applyArchetypeStats(this);
    setMainWeapon(this, weapon);

    this.effects = [];
    this.x = 0;
    this.y = 0;
    this.experience = 0;
    this.money = 0;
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
    this.cooldowns = {};    //item name -> enemy turns left until it can be used again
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

//rolls dice notation: [number of dice, number of sides, modifier]
function rollDice([count, sides, modifier = 0]) {
    let total = modifier;
    for (let i = 0; i < count; i++) total += diceRoll(sides);
    return total;
}

//dice notation as text, e.g. "2d3 + 1". Plain numbers are shown as they are.
function formatDice(dice) {
    if (!Array.isArray(dice)) return String(dice);
    const [count, sides, modifier = 0] = dice;
    return `${count}d${sides} ${modifier >= 0 ? "+" : "-"} ${Math.abs(modifier)}`;
}

//rolls a [[name, chance], ...] table and returns the names that came up.
//Used for room loot and enemy drops; luck (default 1) nudges the chances.
function rollTable(table, luck = 1) {
    return table
        .filter(([, chance]) => Math.random() < Math.min(1, chance * luck))
        .map(([name]) => name);
}

//picks one name from a [[name, weight], ...] table, heavier weights more likely
function pickWeighted(table) {
    const total = table.reduce((sum, entry) => sum + entry[1], 0);
    let roll = Math.random() * total;
    for (const [name, weight] of table) {
        roll -= weight;
        if (roll < 0) return name;
    }
    return table[table.length - 1][0];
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

//is this item in the inventory? Pass true to also count what's currently equipped.
function hasItem(name, includeEquipped = false) {
    return inventory.includes(name)
        || (includeEquipped && Object.values(player.equipment).includes(name));
}

//drops for an enemy
function rollDrops(enemy) {
    for (const name of rollTable(enemy.drops ?? [], player.luck)) {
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

/* Map and entity helpers */

//converting range of weapons to number for range
function convertRangeToNumber(weaponName){
    return RANGE_BY_TYPE[allItems[weaponName]?.type] ?? 1.5;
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

//every enemy within `range` tiles of the player (optionally only the ones the player can see)
function getEnemiesInRange(range, visibleOnly = false) {
    return enemies.filter(e =>
        distance(player.x, player.y, e.x, e.y) <= range && (!visibleOnly || !isInvisible(e)));
}

//can `self` stand on tile (x, y)? Floor or spawn, and nobody else there.
function isWalkable(x, y, self = null) {
    const tile = tiles[y]?.[x];
    return !!tile && (tile.class === "floor" || tile.class === "spawn") && tile.contents.every(c => c === self);
}

//takes an entity off the tile it's standing on
function removeFromTile(entity) {
    const tile = tiles[entity.y]?.[entity.x];
    const idx = tile ? tile.contents.indexOf(entity) : -1;
    if (idx > -1) tile.contents.splice(idx, 1);
}

//moves an entity (player or enemy) to another tile
function moveEntity(entity, newX, newY) {
    removeFromTile(entity);
    tiles[newY][newX].contents.push(entity);
    entity.x = newX;
    entity.y = newY;
}

/* Damage, healing and effects */

//takes health off anything, and logs it. `source` is who or what caused it.
function applyDamage(target, amount, source) {
    const dealt = Math.max(0, Math.round(amount));
    target.health -= Math.round(dealt * (1 - (target.armor ?? 0)));
    logInfo(`${source} dealt ${dealt} damage to ${target.type}`);
    return dealt;
}

//heals anything that has a maxHealth
function heal(entity, amount) {
    entity.health = Math.min(entity.maxHealth ?? Infinity, entity.health + amount);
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

    const roll = Array.isArray(sender.damage) ? rollDice(sender.damage) : sender.damage;
    applyDamage(reciever, roll * (sender.attack ?? 1), sender.type);

    sender.onTakeDamage?.(reciever);
    reciever.onTakeDamage?.(sender);

    if (reciever.faction === "enemy") {
        removeDeadEnemies();
    }
    return true;
}

//what each kind of effect does. Effects are [name, strength, turnsLeft, chance].
//timed: counts down once per enemy turn and is removed when it runs out
//onTick: runs every turn it's active
//Effects not listed here (Invisible, relic passives...) are left alone.
const EFFECT_TYPES = {
    poison: {
        timed: true,
        onTick(entity, [, strength]) { applyDamage(entity, 3 * strength, "Poison"); },
    },
    rage: {
        timed: true,
        onApply(entity)   { entity.attack = (entity.attack ?? 1) * 2; },
        onWearOff(entity) { entity.attack = (entity.attack ?? 1) / 2; },
    },
};

//gives an entity an effect (and runs its onApply, if it has one)
function addEffect(entity, effect) {
    entity.effects.push(effect);
    EFFECT_TYPES[effect[0]]?.onApply?.(entity, effect);
}

//takes an effect off an entity (and runs its onWearOff, so stat changes are undone)
function removeEffect(entity, effect) {
    const idx = entity.effects.indexOf(effect);
    if (idx > -1) entity.effects.splice(idx, 1);
    EFFECT_TYPES[effect[0]]?.onWearOff?.(entity, effect);
}

//everything that counts down once per enemy turn, for any entity: effects AND cooldowns
function tickTimers(entity) {
    for (let i = entity.effects.length - 1; i >= 0; i--) {
        const effect = entity.effects[i];
        const type = EFFECT_TYPES[effect[0]];
        if (!type?.timed) continue;
        type.onTick?.(entity, effect);
        if (--effect[2] <= 0) removeEffect(entity, effect);
    }
    if (entity.cooldowns) {
        for (const name in entity.cooldowns) {
            if (--entity.cooldowns[name] <= 0) delete entity.cooldowns[name];
        }
    }
}
function isInvisible(entity) {
    return entity.effects.some(e => e[0] === "Invisible");
}

//removes every dead enemy from the enemies array and from the map
function removeDeadEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.health > 0) continue;
        removeFromTile(e);
        enemies.splice(i, 1);
        logInfo(`${e.type} was defeated`);
        rollDrops(e);
    }
}

//enemy pathfinding (credit to copilot cuz i lack the braincells)
function enemyPathfinding(enemy, target) {
    const directions = [
        [-1, -1], [0, -1], [1, -1],
        [-1, 0],            [1, 0],
        [-1, 1],  [0, 1],  [1, 1],
    ];
    const canWalk = (x, y) => isWalkable(x, y, enemy);
    const queue = [{ x: enemy.x, y: enemy.y, firstStep: null }];
    const visited = new Set([`${enemy.x},${enemy.y}`]);

    for (let index = 0; index < queue.length; index++) {
        const current = queue[index];
        for (const [stepX, stepY] of directions) {
            const x = current.x + stepX;
            const y = current.y + stepY;
            const key = `${x},${y}`;
            if (visited.has(key) || !canWalk(x, y)) continue;

            if (stepX !== 0 && stepY !== 0 &&
                (!canWalk(current.x + stepX, current.y) ||
                 !canWalk(current.x, current.y + stepY))) continue;

            visited.add(key);
            const firstStep = current.firstStep || { x, y };
            if (distance(x, y, target.x, target.y) <= enemy.range) {
                moveEntity(enemy, firstStep.x, firstStep.y);
                return;
            }

            queue.push({ x, y, firstStep });
        }
    }
}


/* Player statistics and abilities*/

//archetype selection
function selectArchetype(archetype) {
    player.archetype = archetype;
    applyArchetypeStats(player);
    changeScene('hub-scene');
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

//gaussian > normal?
function gaussianRandom(mean, stdev) {
    const u = 1 - Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
}

//change scene
function changeScene(scene) {
    const el = document.getElementById(scene);
    if (!el) {
        console.error(`changeScene: no element with id "${scene}"`);
        return;
    }
    document.querySelectorAll('.scene').forEach(s => s.classList.add('hidden'));
    currentScene = scene;
    el.classList.remove('hidden');
    if (scene === "inventory-scene") drawInventory();
}

//replaces what's in the action bar. `selection` turns on the big layout used when picking an enemy.
function setActionBar(html, { selection = false } = {}) {
    actionBar.classList.toggle("attack-selection-open", selection);
    actionBar.innerHTML = html;
}

const BACK_BUTTON = `<button onclick="dungeonIntroBar()" id="back-button" style="top: 10px; left: 10px;">Back</button>`;


/* Actions */

const DIRECTIONS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

//move da player
function movePlayer(direction) {
    if (player.actionPoints <= 0 || enemyTurnActive || !DIRECTIONS[direction]) return;

    const [dx, dy] = DIRECTIONS[direction];
    const newX = player.x + dx;
    const newY = player.y + dy;
    if (!isWalkable(newX, newY, player)) return; //walls, and no trampling other people, not nice

    moveEntity(player, newX, newY);
    drawMap(ctx,true);
    player.actionPoints--;
    dungeonIntroBar();
}

//gets the player ready for a new run. Keeps what they own (equipment, money, xp).
function resetPlayerForRun() {
    player.health = player.maxHealth;
    player.actionPoints = 1;
    player.specialActionPoints = 1;
    player.x = 0;
    player.y = 0;
    player.cooldowns = {};
    //end every temporary effect properly (so e.g. rage's attack boost is undone),
    //but keep the ones equipped relics are giving
    const relicEffects = Object.values(player.relicEffects);
    for (const effect of [...player.effects]) {
        if (!relicEffects.includes(effect)) removeEffect(player, effect);
    }
}

//wipes the current run (dungeon, enemies, player state). Used when leaving and when dying.
function resetRun() {
    dungeonStarted = false;
    currentDifficulty = 1;
    dungeonLevel = 0;
    generateDungeon();
    enemies = [];
    resetPlayerForRun();
}

//leave the dungeon
function exitDungeon() {
    resetRun();
    changeScene("hub-scene");
}

//what each usable item does. Return true if it was used, false if nothing happened.
const ITEM_USES = {
    "health-potion": () => {
        if (!hasItem("health-potion")) {
            logInfo('You do not have a Health Potion.');
            return false;
        }
        inventory.splice(inventory.indexOf("health-potion"), 1); // consume the item
        heal(player, diceRoll(10) + 5);
        logInfo('You used a Health Potion and restored some health.');
        return true;
    },
    "mana-potion": () => {
        if (!hasItem("mana-potion")) {
            logInfo('You do not have a Mana Potion.');
            return false;
        }
        inventory.splice(inventory.indexOf("mana-potion"), 1); // consume the item
        player.mana = diceRoll(10);
        logInfo('You used a Mana Potion and restored your mana.');
        return true;
    },
    "mushroom": () => {
        heal(player, diceRoll(5) + 2);
        logInfo('You ate a Mushroom and restored some health.');
        return true;
    },
    "berries": () => {
        const targets = getEnemiesInRange(1.5);
        if (targets.length === 0) {
            logInfo('No enemies are close enough to poison.');
            return false; // nothing happened, so no cooldown and no action spent
        }
        // copy the effect so every enemy gets its own countdown
        targets.forEach(e => e.effects.push([...allItems["berries"].effects]));
        logInfo(`You scatter the berries and poison ${targets.length} enemies.`);
        return true;
    },
};

//uses an item. Relic buttons pass the slot they're in ("relic-1"); potion buttons pass a name.
function useItem(source) {
    if (player.actionPoints <= 0 || enemyTurnActive) return;

    const slot = source in player.equipment ? source : null;
    const name = slot ? player.equipment[slot] : source;
    if (!name) return;

    //relics recharge instead of being used up
    const turnsLeft = slot ? player.cooldowns[name] ?? 0 : 0;
    if (turnsLeft > 0) {
        logInfo(`The ${name} is recharging (${turnsLeft} more turn${turnsLeft === 1 ? "" : "s"}).`);
        return;
    }

    const use = ITEM_USES[name];
    if (!use) {
        logInfo(`${name} isn't implemented yet`);
        return;
    }
    if (!use()) return;

    if (slot) player.cooldowns[name] = allItems[name].reload ?? 0;
    player.actionPoints--;
    dungeonIntroBar();
}

//the special actions. `run(room)` does the thing; `archetype` (optional) limits it to one archetype.
const SPECIAL_ACTIONS = {
    "scan-room": {
        label: "Scan room",
        run(room) {
            logInfo('You see ' + allRoomTypes[room[0]].description);
        },
    },
    "dig-for-treasure": {
        label: "Dig for treasure",
        run(room) {
            if (diceRoll(20) === 20) {
                logInfo('You dig for treasure and find a hidden treasure chest!');
                // anything this kind of room can contain, rarer items less likely
                giveItem(pickWeighted(allRoomTypes[room[0]].loot));
            } else {
                logInfo('You dig for treasure but found nothing.');
            }
        },
    },
    "rage": {
        label: "Rage",
        archetype: "barbarian",
        run() {
            logInfo("You enter a rage, increasing your attack power and health.");
            player.effects.push(["rage", 1, 15, 1]); // lasts for 15 turns
        },
    },
};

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
    const special = SPECIAL_ACTIONS[action];
    if (!special) {
        logInfo(`Action "${action}" is not implemented yet`);
        return; // don't spend a point on something that did nothing
    }

    special.run(room);
    player.specialActionPoints--;
    dungeonIntroBar();
}

/* Enemies */

//constructor for enemies
function Enemy(type,level, faction){
    const base = allEnemyTypes[type];
    const scale = level > 1 ? 2 * (level - 1) : 1; //how much bigger than the base enemy

    this.type = type;
    this.level = level;
    this.faction = faction;
    this.biome = base.biome;

    this.health = base.health * scale;
    this.maxHealth = this.health;
    this.damage = base.damage;
    this.attack = level > 1 ? level * 2 : 1;
    this.weight = base.weight * scale;
    this.range = base.range + 0.1 * (level - 1);

    this.drops = base.drops;
    this.attackEffects = base.attackEffects;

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
        setActionBar("ENEMY TURN");
        [player, ...enemies].forEach(tickTimers); //poison, rage, relic cooldowns...
        removeDeadEnemies();

        await sleep(500);
        await enemyAttack();
    } finally {
        enemyTurnActive = false;
        player.actionPoints = 1;
        if (skipped) {
            player.specialActionPoints = Math.min(MAX_SPECIAL_ACTION_POINTS, player.specialActionPoints + 1);
        }
    }

    //back to normal, unless the player died, left, or the floor changed meanwhile
    if (player.health > 0 && !isAdvancingFloor && currentScene === "dungeon-scene" && dungeonStarted) {
        dungeonIntroBar();
        drawMap(ctx,true);
    }
}

/* Dungeon Generation */

//fill the room and enemy pools for a biome: [[name, weight], ...]
function fillPools(dungeonClass) {
    roomPool = Object.entries(allRoomTypes)
        .filter(([, room]) => room.class == dungeonClass)
        .map(([name, room]) => [name, room.weight]);
    enemyPool = Object.entries(allEnemyTypes)
        .filter(([, enemy]) => enemy.biome == dungeonClass)
        .map(([name, enemy]) => [name, enemy.weight]);
}
fillPools(selectedBiome);

//make dungeon
function generateDungeon() {
    const numberOfRooms = Math.max(1, Math.round(gaussianRandom(10, 3)));
    //each room is [room type, loot that's waiting in it]
    dungeon = Array.from({ length: numberOfRooms }, () => {
        const roomType = pickWeighted(roomPool);
        return [roomType, rollTable(allRoomTypes[roomType].loot)];
    });
}
//generate enemies for the dungeon: spend a "weight budget" on random enemies
function generateEnemiesForDungeon(){
    // collect every free floor tile once
    const freeTiles = tiles.flat().filter(t => t.class === "floor" && t.contents.length === 0);

    let budget = 2 + currentDifficulty;
    while (budget > 0 && freeTiles.length > 0) { // stop if the room is full
        const type = pickWeighted(enemyPool);
        const level = Math.max(1, Math.round(gaussianRandom(0.7 + (currentDifficulty * 0.1), 0.3)));
        const newEnemy = new Enemy(type, level, "enemy");

        // pick a random free tile and remove it so enemies don't stack
        const tile = freeTiles.splice(Math.floor(Math.random() * freeTiles.length), 1)[0];
        newEnemy.x = tile.x;
        newEnemy.y = tile.y;
        tile.contents.push(newEnemy);
        enemies.push(newEnemy);

        // every enemy costs at least 1, so a weight of 0 (or less) can't loop forever
        budget -= Math.max(1, allEnemyTypes[type].weight);
    }
}

//force spawns enemies at any tile(for secrets and testings)
function forceSpawnEnemy(x, y, type, level, effects = []) {
    const newEnemy = new Enemy(type, level, "enemy");
    newEnemy.x = x;
    newEnemy.y = y;
    newEnemy.effects = effects;
    tiles[y][x].contents.push(newEnemy);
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

//dungeon map layouts, grouped by dungeon type
let premadeLayouts = {
    forest: [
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
            ["e","e","e","e","w","0","0","0","0","w","0","0","0","w","e","e","e","e"],
            ["e","e","e","e","w","w","w","w","w","w","w","w","w","w","e","e","e","e"],
        ],
    ],
};
//uncomment to add a big forest room to the pool:
//premadeLayouts.forest.push(makeOpenRoom(30, 18));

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

//builds the tiles from a random layout and puts the player on the spawn tile
function generateMap(type) {
    const layouts = premadeLayouts[type] ?? premadeLayouts.forest;
    const layout = layouts[Math.floor(Math.random() * layouts.length)];

    tiles = layout.map((row, y) => row.map((char, x) => {
        const tile = new Tile(x, y, char);
        if (char === "s") {
            player.x = x;
            player.y = y;
            tile.contents.push(player);
        }
        return tile;
    }));
}

//things to do with drawing the map

//how many tile rows the camera shows. The width shows as many columns as fit.
const VIEW_ROWS = 9;

const FACTION_COLORS = { enemy: "red", player: "yellow" };

//the camera is always centred on the player, so the map itself can be any size
function getLayout(canvas) {
    const tileSize = Math.max(1, Math.floor(canvas.height / VIEW_ROWS));
    //pixel position of tile (0, 0): shifted so the player's tile lands in the middle
    const offsetX = Math.floor((canvas.width - tileSize) / 2) - player.x * tileSize;
    const offsetY = Math.floor((canvas.height - tileSize) / 2) - player.y * tileSize;
    return { rows: tiles.length, tileSize, offsetX, offsetY };
}

//shades the area the player can reach with their weapon
function drawRange(ctx, color) {
    const { tileSize, offsetX, offsetY } = getLayout(ctx.canvas);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(player.x * tileSize + offsetX + tileSize / 2, player.y * tileSize + offsetY + tileSize / 2, player.range * tileSize, 0, 2 * Math.PI);
    ctx.fill();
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
                ctx.fillStyle = isInvisible(c)
                    ? "rgba(255, 255, 255, 0.05)"
                    : FACTION_COLORS[c.faction] ?? "white";
                ctx.fillRect(x + tileSize * 0.25, y + tileSize * 0.25, tileSize * 0.5, tileSize * 0.5);
            }
        }
    }

    if (includeRange) drawRange(ctx, "rgba(255, 0, 0, 0.1)");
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
    setActionBar("FLOOR CLEARED");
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
    infoLog.textContent = enemies
        .filter(e => !isInvisible(e))
        .map(e => `${e.type} (Level ${e.level})`)
        .join("\n\n");
    infoLog.scrollTop = infoLog.scrollHeight;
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
    setActionBar(`
    <div class = "action-bar-row"><button onclick="attackEnemyBar();">1. Attack</button>
    <button onclick = "itemsBar();">2. Items</button>
    <button onclick = "actionsBar();">3. Special Actions</button></div>
    <div class = "action-bar-row"><button onclick="movePlayerBar();">4. Move</button>
    <button onclick="skipTurn();">5. Skip Turn</button>
    <button onclick="exitDungeon();">6. Exit dungeon</button></div>`);
}

function attackEnemyBar() {
    setActionBar(`
    <div class = "action-bar-row selection-header">${BACK_BUTTON}</div>
    <div class = "action-bar-row selection-header"><p style = "font-size: 15px;position: absolute; top: 10px;">Click on an enemy to attack.</p></div>
    <div id = "attack-selection-container">
        <div id = "display-enemy-info">
            <div id = "enemy-info-name"></div>
            <div class = "enemy-info-grid">
                <div class = "enemy-info-stat">Level <span id = "enemy-info-level"></span></div>
                <div class = "enemy-info-stat">Health <span id = "enemy-info-health"></span></div>
                <div class = "enemy-info-stat">Damage <span id = "enemy-info-damage"></span></div>
                <div class = "enemy-info-stat">Range <span id = "enemy-info-range"></span></div>
            </div>
            <div id = "enemy-info-description"></div>
        </div>
    </div>`, { selection: true });

    const selectionCanvas = document.createElement("canvas");
    selectionCanvas.id = "attack-selection-canvas";
    document.getElementById("attack-selection-container").appendChild(selectionCanvas);
    resizeCanvas(selectionCanvas);

    //the enemy info panel: one element per stat, filled in (or cleared) together
    const infoEls = Object.fromEntries(
        ["name", "level", "health", "damage", "range", "description"]
            .map(key => [key, document.getElementById(`enemy-info-${key}`)]));
    function showEnemyInfo(target) {
        const fields = target
            ? {
                name: target.type,
                level: target.level,
                health: target.health,
                damage: `${target.attack}(${formatDice(target.damage)})`,
                range: target.range,
                description: allEnemyTypes[target.type].description,
            }
            : { name: "Hover over an enemy to inspect it." };
        for (const key in infoEls) infoEls[key].textContent = fields[key] ?? "";
    }
    showEnemyInfo(null);

    const sctx = selectionCanvas.getContext("2d");
    drawMap(sctx);
    drawRange(sctx, "rgba(255, 0, 0, 0.3)");

    const { tileSize, offsetX, offsetY } = getLayout(selectionCanvas);
    const range = player.range;

    //highlight enemies that can be attacked
    sctx.fillStyle = "rgba(0, 255, 0, 0.5)";
    for (const e of getEnemiesInRange(range, true)) {
        sctx.fillRect(offsetX + e.x * tileSize, offsetY + e.y * tileSize, tileSize, tileSize);
    }

    function getEnemyAtPointer(e) {
        const rect = selectionCanvas.getBoundingClientRect();
        const canvasX = (e.clientX - rect.left) * selectionCanvas.width / rect.width;
        const canvasY = (e.clientY - rect.top) * selectionCanvas.height / rect.height;
        const j = Math.floor((canvasX - offsetX) / tileSize);
        const i = Math.floor((canvasY - offsetY) / tileSize);
        return getVisibleEnemyAt(i, j) ?? null;
    }

    selectionCanvas.addEventListener("mousemove", (e) => showEnemyInfo(getEnemyAtPointer(e)));
    selectionCanvas.addEventListener("mouseleave", () => showEnemyInfo(null));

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
    const usable = getEquippedRelics().filter(r => allItems[r.name].triggerable);
    const relicButtons = usable.length
        ? usable.map(r => {
            const turnsLeft = player.cooldowns[r.name] ?? 0;
            return turnsLeft > 0
                ? `<button disabled style="opacity:0.4;cursor:not-allowed;">${r.name} (${turnsLeft})</button>`
                : `<button onclick="useItem('${r.slot}')">${r.name}</button>`;
        }).join("")
        : `<p>No usable relics equipped.</p>`;

    setActionBar(`
    <div class = "action-bar-row">${relicButtons}</div>
    <div class = "action-bar-row">
    <button onclick="useItem('health-potion')">Health Potion</button>
    <button onclick="useItem('mana-potion')">Mana Potion</button>
    </div>
    ${BACK_BUTTON}`);
}

//special actions: everyone gets the general ones, plus whatever their archetype unlocks (in a second row)
function actionsBar(){
    const toButtons = (matches) => Object.entries(SPECIAL_ACTIONS)
        .filter(([, action]) => matches(action))
        .map(([id, action]) => `<button onclick="performAction('${id}')">${action.label}</button>`)
        .join("");

    const general = toButtons(action => !action.archetype);
    const archetype = toButtons(action => action.archetype === player.archetype);

    setActionBar(`
    <div class = "action-bar-row">${general}</div>
    ${archetype ? `<div class = "action-bar-row">${archetype}</div>` : ""}
    ${BACK_BUTTON}`);
}

function movePlayerBar(){
    setActionBar(`
    <div class = "action-bar-row"><button onclick="movePlayer('up')">Up</button>
    <button onclick="movePlayer('right')">Right</button></div>
    <div class = "action-bar-row"><button onclick="movePlayer('left')">Left</button>
    <button onclick="movePlayer('down')">Down</button></div>
    ${BACK_BUTTON}`);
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
    if (item.type in RANGE_BY_TYPE) return "weapon";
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

//puts an item in a slot and applies what it does
function applyEquipment(slot, name) {
    player.equipment[slot] = name;
    if (slot === "main-weapon") setMainWeapon(player, name);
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
    const details = [];
    if (getItemKind(name) === "weapon") details.push(formatDice(item.damage), item.type);
    if (item.triggerable) details.push(`recharges in ${item.reload ?? 0} turns`);
    return `${name}${details.length ? ` (${details.join(", ")})` : ""}: ${item.description}`;
}

function setInventoryMessage(text) {
    let el = document.getElementById("inventory-message");
    if (!el) {
        el = document.createElement("div");
        el.id = "inventory-message";
        el.style.cssText = "color:white;font:14px Arial,sans-serif;min-height:3em;";
        document.getElementById("equipment-panel").appendChild(el);
    }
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

//changes secondary bar to show action points, health and weapon damage
let lastSecondaryBarKey = "";
function updateSecondaryBar() {
    if (!secondaryBar) return;

    //cheap check first: this runs every frame, so only rebuild the HTML when something changed
    const key = `${player.actionPoints}|${player.specialActionPoints}|${player.health}|${player.weapon}`;
    if (key === lastSecondaryBarKey) return;
    lastSecondaryBarKey = key;

    secondaryBar.innerHTML = `
            <div id = "secondary-bar-row"><div id="action-points" class = "secondary-bar-item" >Action Points: ${player.actionPoints}</div><div id="bonus-action-points" class = "secondary-bar-item">Special Action Points: ${player.specialActionPoints}</div></div>
            <div id = "secondary-bar-row"><div id="health" class = "secondary-bar-item">Health: ${Math.max(0, player.health)}</div><div id="attack" class = "secondary-bar-item">Weapon Damage: ${formatDice(player.damage)}</div></div>
        `;
}
updateSecondaryBar();

generateDungeon();

//give testing relic
inventory.push("mushroom");
inventory.push("health-potion");
inventory.push("mana-potion");
function draw(){
    requestAnimationFrame(draw);
    switch(currentScene){
        case "hub-scene":
        break;
        case "dungeon-scene":
            updateSecondaryBar();

            if (!dungeonStarted || isAdvancingFloor) break;

            if (player.health <= 0) {
                resetRun(); // a fresh run next time, and full health
                changeScene("death-scene");
                break;
            }

            if (enemies.length === 0) {
                if (dungeonLevel >= dungeon.length - 1) {
                    collectRoomLoot();
                    logInfo("You have reached the final floor of the dungeon.");
                    setActionBar("DUNGEON CLEARED");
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
