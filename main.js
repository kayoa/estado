import { World } from './world.js';
let world;

function preload() {

    world = new World();

    // Inicializa todos os arrays de modelos do player antes de carregar qualquer modelo
    world.models.player = {
        plant: [],
        idle: [],
        run: [],
        use: [],
        sitting: [],
        up: [],
        backflip: [],
        kick: [],
        dying: [],
        gettingup: []
    };

    // Carrega todos os frames da animação de plantar
    // Os arquivos vão de plant0208.obj até plant0216.obj (ajuste se houver mais/menos)
    for (let i = 208; i <= 216; i++) {
        const frameNum = String(i).padStart(4, '0');
        world.models.player.plant.push(safeLoadModel(`data/player/planting/plant${frameNum}.obj`));
    }

    world.models.player.idle[0] = safeLoadModel('data/player/idle/0.obj');
    for (let f = 0; f < world.RUN_FRAMES; f++) {
        world.models.player.run[f] = safeLoadModel(`data/player/run/${f}.obj`);
    }
    for (let f = 0; f < world.USE_FRAMES; f++) {
        world.models.player.use[f] = safeLoadModel(`data/player/use/${f}.obj`);
    }
    world.models.player.sitting[0] = safeLoadModel('data/player/sitting/Untitled0010.obj');
    for (let f = 0; f < world.UP_FRAMES; f++) {
        const frameNum = String(f + 1).padStart(4, '0');
        world.models.player.up[f] = safeLoadModel(`data/player/up/up${frameNum}.obj`);
    }
    for (let f = 0; f < 250; f++) {
        const frameNum = String(f + 1).padStart(4, '0');
        world.models.player.backflip[f] = safeLoadModel(`data/player/Backflip1/bkflip${frameNum}.obj`);
    }
    for (let f = 0; f < world.KICK_FRAMES; f++) {
        const frameNum = String(f + 1).padStart(4, '0');
        world.models.player.kick[f] = safeLoadModel(`data/player/kick/kick${frameNum}.obj`);
    }
    for (let f = 0; f < world.DYING_FRAMES; f++) {
        const frameNum = String(f + 1).padStart(4, '0');
        world.models.player.dying[f] = safeLoadModel(`data/player/dying/dying${frameNum}.obj`);
    }
    for (let f = 0; f < world.GETTINGUP_FRAMES; f++) {
        const frameNum = String(f + 1).padStart(4, '0');
        world.models.player.gettingup[f] = safeLoadModel(`data/player/getting up/gettingup${frameNum}.obj`);
    }

    // Carregar modelos de estruturas
    world.models.chair = safeLoadModel('data/structure/cadeira.obj');
    world.models.toilet = safeLoadModel('data/structure/10778_Toilet_V2.obj');
    world.models.caixa = safeLoadModel('data/structure/caixa.obj');
    world.models.bottle = safeLoadModel('data/structure/Bottle 2.obj');
    //world.models.tower = safeLoadModel('data/structure/wooden watch tower2.obj');
}

function safeLoadModel(path) {
    let mdl = null;
    try {
        mdl = loadModel(path, true,
            () => { console.log('Modelo carregado:', path); },
            () => { console.log('Erro ao carregar:', path); }
        );
    } catch (e) {
        console.log('Exceção ao carregar modelo:', path, e);
    }
    return mdl;
}


function setup() {
    createCanvas(800, 600, WEBGL);

    // posicionamento inicial da câmera: eyeX, eyeY, eyeZ, centerX, centerY, centerZ, upX, upY, upZ
    camera(100, -500, 900,   // posição da câmera (eye)
           0, 0, 0,     // centro/target da câmera (center) -> centerX = 100 aqui
           0, 1, 0);      // vetor "up"

    world.new_cube(createVector(200, 0, 200), createVector(100, 120, 100), 2);
    world.new_cube(createVector(-320, -400, 160), createVector(100, 120, 100), 2);
    world.new_cube(createVector(0, -40, 480), createVector(60, 60, 60));
    const cubes = []; // registra todos os AABBs criados

    function spawnCube(pos, size, type = 1) {
        const half = p5.Vector.mult(size, 0.5);
        const aabb = {
            min: createVector(pos.x - half.x, pos.y - half.y, pos.z - half.z),
            max: createVector(pos.x + half.x, pos.y + half.y, pos.z + half.z)
        };

        // checa overlap com todos os existentes
        for (let c of cubes) {
            if (
                aabb.min.x <= c.max.x && aabb.max.x >= c.min.x &&
                aabb.min.y <= c.max.y && aabb.max.y >= c.min.y &&
                aabb.min.z <= c.max.z && aabb.max.z >= c.min.z
            ) {
                return false; // bateu → descarta
            }
        }

        cubes.push(aabb);
        world.new_cube(pos, size, type);
        return true;
    }

    // seed inicial
    spawnCube(createVector(-320, -40, 160), createVector(100, 120, 100), 2);
    spawnCube(createVector(-320, -400, 160), createVector(100, 120, 100), 2);
    spawnCube(createVector(0, -40, 480), createVector(60, 60, 60), 1);

    /* spam controlado de cubos (centenas, zero interpenetração)
    for (let i = 0; i < 1000; i++) {
        let tries = 0;
        while (tries < 50) {
            const pos = createVector(
                random(-1000, 1000),
                random(-1000, 1000),
                random(-1000, 1000)
            );

            const size = createVector(
                random(40, 50),
                random(40, 50),
                random(40, 50)
            );

            if (spawnCube(pos, size, 1)) break; // aprovado
            tries++;
       }
    }
     */


    // Place each structure OBJ five times at random positions
    const structureDefs = [
        {
            model: world.models.chair,
            size: createVector(60, 180, 60),
            texture: loadImage('data/structure/cadeira_0.png'),
            scale: 3
        },
        {
            model: world.models.toilet,
            size: createVector(50, 86, 115),
            texture: loadImage('data/structure/Toilet.jpg'),
            scale: 3,
            rotation: HALF_PI
        },
        {
            model: world.models.caixa,
            size: createVector(90, 90, 90),
            texture: loadImage('data/structure/caixa_0.png'),
            scale: 4.5
        },
        {
            model: world.models.bottle,
            size: createVector(60, 40, 52),
            texture: loadImage('data/structure/2.jpg'),
            scale: 0.1
        },
        {
            model: loadModel('data/structure/wooden watch tower2.obj'),
            size: createVector(120, 400, 120),
            texture: loadImage('data/test.png'),
            scale: 50
        }
    ];

    for (const def of structureDefs) {
        for (let i = 0; i < 5; i++) {
            // Random position within a reasonable range
            const pos = createVector(
                random(-800, 800),
                -40,
                random(-800, 800)
            );
            world.new_cube(
                pos,
                def.size,
                2,
                def.texture,
                def.model,
                false,
                def.scale,
                def.rotation || 0
            );
        }
    }

    world.new_creature({
        position: createVector(0, -40, 0),
        state: "idle",
        npc: false,
        modelScale: 1
    });

    for (let i = 0; i < 3; i++) {
        const spawn = createVector(random(-200, 200), -40, random(-200, 200));
        const target = createVector(random(-200, 200), -40, random(-200, 200));
        const dir = p5.Vector.sub(target, spawn).normalize();
        world.new_creature({
            position: spawn,
            npc: true,
            traveling: true,
            dirVec: dir,
            speed: 1.2,
            targetPos: target,
            modelScale: 1
        });
    }
}

function draw() {
    if (world.creatures.length > 0) {
        const player = world.creatures[0];

        // Enquanto a animação de plantar está rodando (não chegou no último frame), ignora qualquer input
        let plantLock = false;
        if (player.state === "plant") {
            const plantFrames = world.models.player.plant.length;
            if (player.frame < plantFrames - 1) {
                plantLock = true;
            }
        }

        if (!plantLock) {
            // Check if player wants to sit/stand (E key)
            if (keyIsDown(69)) { // E key
                if (!player._eKeyPressed) {
                    player._eKeyPressed = true;
                    if (player.state === "sitting") {
                        // Stand up
                        player.state = "idle";
                        player.frame = 0;
                        player.sittingOnEdge = null;
                    } else {
                        // Try to sit
                        world.tryToSit(player);
                    }
                }
            } else {
                player._eKeyPressed = false;
            }

            // Check for backflip (Q key)
            if (keyIsDown(81)) { // Q key
                if (!player._qKeyPressed && player.state !== "sitting" && player.state !== "up" && player.state !== "backflip" && player.state !== "kick") {
                    player._qKeyPressed = true;
                    player.state = "backflip";
                    player.frame = 0;
                    player._lastAnimTime = millis();
                }
            } else {
                player._qKeyPressed = false;
            }

            // Check for kick (F key)
            if (keyIsDown(70)) { // F key
                if (!player._fKeyPressed && player.state !== "sitting" && player.state !== "up" && player.state !== "backflip" && player.state !== "kick") {
                    player._fKeyPressed = true;
                    player.state = "kick";
                    player.frame = 0;
                    player._lastAnimTime = millis();
                }
            } else {
                player._fKeyPressed = false;
            }

            // Check for plant animation (P key)
            if (keyIsDown(80)) { // P key
                if (!player._pKeyPressed && player.state !== "plant") {
                    player._pKeyPressed = true;
                    player.state = "plant";
                    player.frame = 0;
                    player._lastAnimTime = millis();
                }
            } else {
                player._pKeyPressed = false;
            }

            if (
                player.state !== "sitting" &&
                player.state !== "up" &&
                player.state !== "backflip" &&
                player.state !== "kick" &&
                player.state !== "dying" &&
                player.state !== "gettingup" &&
                player.state !== "plant"
            ) {
                // Check for climb (Shift key)
                if (keyIsDown(16)) { // Shift key
                    world.tryToClimb(player);
                } else {
                    const movement = world.cameraRelativeMovement();
                    if (movement.mag() > 0.001) {
                        player._inputMoveVec = movement.copy();
                        player.state = "run";
                    } else {
                        if (player.state !== "sitting") {
                            player.state = "idle";
                            player.frame = 0;
                        }
                        if (player._inputMoveVec) delete player._inputMoveVec;
                    }

                    // Pulo
                    if (keyIsDown(32)) {
                        world.jump(player);
                    }
                }
            }
        }
    }

    world.render();
}

// a gente precisa disso aqui pq o p5.js não expõe as funções globais em módulos
window.preload = preload;
window.setup = setup;
window.draw = draw;