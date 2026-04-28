
let player;
let cursors;
let hexGrid = [];
let currentHex = {q: 0, r: 0};
let hexRadius = 80;
let hexHeight = hexRadius * 2;
let hexWidth = Math.sqrt(3) * hexRadius;
let cellInfo = {};
let enemies = [];
let items = [];
let transitionInProgress = false;
    // Tipos de celdas con propiedades
const cellTypes = {
            'plaza': { name: 'Plaza Central', color: 0x4ecca3, enemies: 0, items: 2 },
            'camino': { name: 'Camino Empedrado', color: 0xa9a9a9, enemies: 2, items: 1 },
            'bosque': { name: 'Bosque Oscuro', color: 0x2a9d8f, enemies: 4, items: 1 },
            'pantano': { name: 'Pantano Traicionero', color: 0x264653, enemies: 3, items: 2 },
            'montaña': { name: 'Montaña Escarpada', color: 0xe76f51, enemies: 1, items: 3 },
            'castillo': { name: 'Castillo Abandonado', color: 0xf4a261, enemies: 5, items: 3 }
};


const config = {
  type: Phaser.AUTO,
    width: 1000,  // Ancho igual al de tu imagen
  height: 1000, // Alto igual al de tu imagen
  pixelArt : true,
  roundPixels: true,
  render:{
    antialias: false,
    antialiasGL: false,
    roundPixels: true
  },
  parent: 'game-container',
  physics: {
    default: 'arcade',
    arcade: {
        gravity: { y: 0 , x:0 },
        debug: false, // Útil para ver los colisionadores
        checkCollision: {
            up: true,
            down: true,
            left: true,
            right: true
        }
    }
},
scene: {
    preload: preload,
    create: create,
    update: update
  }
};

let game = new Phaser.Game(config);
 
function preload() {

    // TILED
   this.load.tilemapTiledJSON('mapa','Assets/ELOSHOMAPS/nivel1.json');
    this.load.image('overw','Assets/ELOSHOMAPS/Overworld.png');
    this.load.image('tiless','Assets/ELOSHOMAPS/tiles.png');
    this.load.image('inter','Assets/ELOSHOMAPS/Inner.png');
    



this.load.spritesheet('player', 'Assets/Main_Characters/Mask_Dude/run_(32x32).png', {
        frameWidth: 32,  // Ancho de cada frame
        frameHeight: 32 // Alto de cada frame
      //  endFrame: 12     // Número total de frames (opcional)
    });

this.load.spritesheet('enemy1', 'Assets/Main_Characters/Ninja_Frog/Idle_(32x32).png', {
        frameWidth: 32,  // Ancho de cada frame
        frameHeight: 32 // Alto de cada frame
      //  endFrame: 12     // Número total de frames (opcional)
    });

    this.load.spritesheet('item1', 'Assets/Fruits/Apple.png', {
        frameWidth: 32,  // Ancho de cada frame
        frameHeight: 32 // Alto de cada frame
      //  endFrame: 12     // Número total de frames (opcional)
    });



}

function create() {


this.physics.world.setBounds(0, 0, config.width, config.height);

var map = this.make.tilemap({key:'mapa'});


var tileset1 = map.addTilesetImage("Overworld","overw");
var tileset2 = map.addTilesetImage("tiles1","tiless");


var piso1 = map.createLayer('piso',[tileset1],0,0);
var piso2 = map.createLayer('objetos',[tileset1,tileset2],0,0);
var piso3 = map.createLayer('CASentrYtorres1',[tileset1,tileset2],0,0);
var piso4 = map.createLayer('detalles1',[tileset1,tileset2],0,0);


console.log('=== CAPAS EN EL JSON ===');
map.layers.forEach(layer => console.log(' -', layer.name));

//piso1.setCollisionByExclusion([-1]);


//piso2.setCollisionByExclusion([-1]);

//piso3.setCollisionByExclusion([-1]);


piso1.setDepth(1);
piso2.setDepth(2);
piso3.setDepth(4);
piso4.setDepth(5);

const startPos = axialToPixel(0, 0);

player = this.physics.add.sprite(startPos.x, startPos.y, 'player');
player.setCollideWorldBounds(true); // Para que no salga de la pantalla
player.setScale(0.3);
player.setDepth(3);



this.physics.add.collider(player, piso1);
this.physics.add.collider(player, piso2);
//this.physics.add.collider(player, piso3);

camera = this.cameras.main;

camera.startFollow(player);
camera.setFollowOffset(0,0);
camera.setBounds(0,0,config.width, config.height);
camera.setLerp(0.1,0.1);
camera.setZoom(4);

this.anims.create({
        key: 'walk',
        frames: this.anims.generateFrameNumbers('player', { start: 0, end: 5 }),
        frameRate: 10, // Velocidad (frames por segundo)
        repeat: -1      // Bucle infinito
    });

  this.anims.create({
        key: 'jump',
        frames: this.anims.generateFrameNumbers('player', { start: 5, end: 10 }),
        frameRate: 10, // Velocidad (frames por segundo)
        repeat: -1      // Bucle infinito
    });

    // Asignar teclas/controles
    cursors = this.input.keyboard.createCursorKeys();
    this.input.keyboard.addKey('SPACE');
    generateCellContent.call(this, 0, 0);
    updateCellInfo();
}

function update() {
    // Lógica de movimiento y animaciones
   

    if (cursors.left.isDown) {
        player.setVelocityX(-80);
        player.flipX = true; // Voltear sprite si camina a la izquierda
        player.anims.play('walk', true);
    } 
    else if (cursors.right.isDown) {
        player.setVelocityX(80);
        player.flipX = false;
        player.anims.play('walk', true);
    } 
    else if (cursors.up.isDown ) {
        player.setVelocityY(-80);
        player.anims.play('walk', true);
    }
 
    else if (cursors.down.isDown)
       {
        player.setVelocityY(80);
        player.anims.play('walk', true);
    }

    // Ataque (barra espaciadora)
    else if (this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).isDown) {
        player.anims.play('attack', true);
    }
     else {
        player.setVelocityX(0);
         player.setVelocityY(0);
    }

      checkHexTransition.call(this);
    
    // Rotar enemigos (para demostración)
    enemies.forEach(enemy => {
        enemy.rotation += 0.01; });
}


function createHexGrid() {
    const gridSize = 3; // Radio del grid
    
    for (let q = -gridSize; q <= gridSize; q++) {
        for (let r = -gridSize; r <= gridSize; r++) {
            // Comprobar si está dentro del radio hexagonal
            if (Math.abs(q) + Math.abs(r) + Math.abs(-q - r) <= 2 * gridSize) {
                const s = -q - r;
                if (Math.abs(q) <= gridSize && Math.abs(r) <= gridSize && Math.abs(s) <= gridSize) {
                    const pos = axialToPixel(q, r);
                    
                    // Crear hexágono gráfico
                    const graphics = this.add.graphics();
                    drawHexagon(graphics, pos.x, pos.y, getRandomCellType());
                    
                    // Almacenar información de la celda
                    hexGrid.push({q, r, graphics});
                    
                    // Generar contenido si está cerca del centro
                    if (Math.abs(q) <= 1 && Math.abs(r) <= 1) {
                        generateCellContent.call(this, q, r);
                    }
                }
            }
        }
    }
}

function checkHexTransition() {
    if (transitionInProgress) return;
    
    // Calcular distancia desde el centro de la celda actual
    const center = axialToPixel(currentHex.q, currentHex.r);
    const dx = player.x - center.x;
    const dy = player.y - center.y;
    const distance = Math.sqrt(dx*dx + dy*dy);
    
    // Si está cerca del borde, verificar transición
    if (distance > hexRadius * 0.8) {
        // Determinar dirección
        const angle = Math.atan2(dy, dx);
        
        // Convertir ángulo a dirección hexagonal
        const hexDir = Math.round(angle / (Math.PI / 3));
        
        // Calcular nueva celda basada en la dirección
        const directions = [
            {dq: 1, dr: 0}, {dq: 1, dr: -1}, {dq: 0, dr: -1},
            {dq: -1, dr: 0}, {dq: -1, dr: 1}, {dq: 0, dr: 1}
        ];
        
        const dir = directions[(hexDir + 6) % 6];
        const newQ = currentHex.q + dir.dq;
        const newR = currentHex.r + dir.dr;
        
        // Verificar si la nueva celda existe
        const cellExists = hexGrid.some(hex => hex.q === newQ && hex.r === newR);
        
        if (cellExists) {
            transitionInProgress = true;
            
            // Transición a nueva celda
            this.time.delayedCall(300, () => {
                currentHex = {q: newQ, r: newR};
                updateCellInfo();
                transitionInProgress = false;
                
                // Mover jugador ligeramente hacia el centro
                const newCenter = axialToPixel(newQ, newR);
                const angleToCenter = Math.atan2(newCenter.y - player.y, newCenter.x - player.x);
                const moveDist = hexRadius * 0.2;
                
                player.x += Math.cos(angleToCenter) * moveDist;
                player.y += Math.sin(angleToCenter) * moveDist;
            });
        }
    }
}

function getRandomCellType() {
    const types = Object.keys(cellTypes);
    return types[Phaser.Math.Between(0, types.length - 1)];
}

function axialToPixel(q, r) {
    const x = hexWidth * (q + r/2);
    const y = hexHeight * 3/4 * r;
    
    // Ajustar al centro del canvas
    return {
        x: x + config.width/2,
        y: y + config.height/2
    };
}

function generateCellContent(q, r) {
    const center = axialToPixel(q, r);
    const cellType = cellInfo[`${center.x},${center.y}`] || 'camino';
    const typeInfo = cellTypes[cellType];
    
    // Generar enemigos
    for (let i = 0; i < typeInfo.enemies; i++) {
        // Posición aleatoria dentro del hexágono
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * hexRadius * 0.7;
        const x = center.x + distance * Math.cos(angle);
        const y = center.y + distance * Math.sin(angle);
        
        // Seleccionar tipo de enemigo aleatorio
        const enemyType = `enemy${Phaser.Math.Between(1, 3)}`;
        const enemy = this.add.sprite(x, y, enemyType);
        enemy.setScale(0.8 + Math.random() * 0.4);
        enemies.push(enemy);
        
        // Guardar referencia a la celda
        enemy.cell = {q, r};
    }
    
    // Generar objetos
    for (let i = 0; i < typeInfo.items; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * hexRadius * 0.7;
        const x = center.x + distance * Math.cos(angle);
        const y = center.y + distance * Math.sin(angle);
        
        const itemType = `item${Phaser.Math.Between(1, 2)}`;
        const item = this.add.sprite(x, y, itemType);
        item.setScale(0.5);
        items.push(item);
        
        // Animación de flotación
        this.tweens.add({
            targets: item,
            y: item.y - 10,
            duration: 1000 + Math.random() * 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Guardar referencia a la celda
        item.cell = {q, r};
    }
}

function updateCellInfo() {
    const center = axialToPixel(currentHex.q, currentHex.r);
    const cellType = cellInfo[`${center.x},${center.y}`] || 'camino';
    const typeInfo = cellTypes[cellType];
    
    document.getElementById('cell-coords').textContent = `(${currentHex.q},${currentHex.r})`;
    document.getElementById('cell-type').textContent = typeInfo.name;
    
    // Actualizar enemigos e items
    const enemiesElement = document.getElementById('cell-enemies');
    const itemsElement = document.getElementById('cell-items');
    
    enemiesElement.innerHTML = '';
    itemsElement.innerHTML = '';
    
    for (let i = 0; i < typeInfo.enemies; i++) {
        enemiesElement.innerHTML += '<span class="enemy"></span>';
    }
    
    for (let i = 0; i < typeInfo.items; i++) {
        itemsElement.innerHTML += '<span class="item"></span>';
    }
}



function drawHexagon(graphics, centerX, centerY, cellType) {
    const color = cellTypes[cellType].color;
    graphics.fillStyle(color, 0.7);
    graphics.lineStyle(4, 0x000000, 1);
    
    graphics.beginPath();
    for (let i = 0; i < 6; i++) {
        const angle = Math.PI / 3 * i + Math.PI/6; // Ajuste para orientación "pointy-top"
        const x = centerX + hexRadius * Math.cos(angle);
        const y = centerY + hexRadius * Math.sin(angle);
        
        if (i === 0) {
            graphics.moveTo(x, y);
        } else {
            graphics.lineTo(x, y);
        }
    }
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();
    
    // Almacenar tipo de celda
    cellInfo[`${centerX},${centerY}`] = cellType;
}