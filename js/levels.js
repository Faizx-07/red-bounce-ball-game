/**
 * Progressive Kid-Friendly Level Configurations
 * Level 1: Sunny Meadow
 * Level 2: Bouncy Canyons
 * Level 3: The Rolling Hills
 * Level 4 (Bonus Boss Level from Stitch Screen 2): Boulder Mountain
 */
export const LEVEL_DATA = [
  // ==========================================
  // LEVEL 1: Sunny Meadow
  // ==========================================
  {
    id: 0,
    name: "Sunny Meadow",
    subtitle: "Rolling hills, gentle gaps & golden stars",
    desc: "Welcome! Use Arrow Keys or WASD (or touch buttons) to roll and jump across the meadow platforms.",
    playerStart: { x: 80, y: 350 },
    platforms: [
      { x: 0, y: 440, w: 460, h: 100 },
      { x: 540, y: 440, w: 360, h: 100 },
      { x: 740, y: 340, w: 190, h: 40 },
      { x: 990, y: 440, w: 520, h: 100 },
      { x: 1250, y: 330, w: 170, h: 35 },
      { x: 1570, y: 440, w: 600, h: 100 },
      { x: 1810, y: 330, w: 230, h: 40 },
      { x: 2260, y: 440, w: 600, h: 100 }
    ],
    stars: [
      { x: 260, y: 390 },
      { x: 500, y: 330 },
      { x: 830, y: 285 },
      { x: 1140, y: 380 },
      { x: 1330, y: 275 },
      { x: 1710, y: 380 },
      { x: 1920, y: 275 },
      { x: 2460, y: 380 }
    ],
    checkpoints: [{ x: 1100, y: 440 }],
    goal: { x: 2640, y: 440 },
    crates: [],
    bouncyPads: [],
    movingPlatforms: [],
    enemies: [],
    waterHazards: [{ x: 460, y: 470, w: 80, h: 70 }]
  },

  // ==========================================
  // LEVEL 2: Bouncy Canyons
  // ==========================================
  {
    id: 1,
    name: "Bouncy Canyons",
    subtitle: "Pushable crates & super bouncy mushrooms",
    desc: "Push crates to climb higher ledges and bounce on bright mushrooms to soar high into the sky!",
    playerStart: { x: 80, y: 350 },
    platforms: [
      { x: 0, y: 440, w: 490, h: 100 },
      { x: 490, y: 320, w: 330, h: 220 }, // High cliff that requires pushing crate
      { x: 910, y: 440, w: 460, h: 100 },
      { x: 1450, y: 440, w: 360, h: 100 },
      { x: 1910, y: 260, w: 250, h: 40 }, // High bouncy island
      { x: 2260, y: 440, w: 650, h: 100 }
    ],
    crates: [
      { x: 340, y: 380, w: 50, h: 50 } // Push towards the cliff at x=490
    ],
    bouncyPads: [
      { x: 1190, y: 415, w: 55, h: 25 },
      { x: 1690, y: 415, w: 55, h: 25 }
    ],
    stars: [
      { x: 250, y: 380 },
      { x: 590, y: 265 },
      { x: 710, y: 265 },
      { x: 1195, y: 200 },
      { x: 1540, y: 380 },
      { x: 1715, y: 190 },
      { x: 2020, y: 205 },
      { x: 2500, y: 380 }
    ],
    checkpoints: [{ x: 1010, y: 440 }],
    goal: { x: 2720, y: 440 },
    movingPlatforms: [],
    enemies: [],
    waterHazards: [
      { x: 820, y: 470, w: 90, h: 70 },
      { x: 1370, y: 470, w: 80, h: 70 }
    ]
  },

  // ==========================================
  // LEVEL 3: The Rolling Hills
  // ==========================================
  {
    id: 2,
    name: "The Rolling Hills",
    subtitle: "Moving cog-platforms, water & grumpy Blockies",
    desc: "Ride moving platforms across water hazards and bounce on top of grumpy Blocky enemies to squish them!",
    playerStart: { x: 80, y: 350 },
    platforms: [
      { x: 0, y: 440, w: 420, h: 100 },
      { x: 740, y: 440, w: 490, h: 100 },
      { x: 1530, y: 440, w: 410, h: 100 },
      { x: 2270, y: 440, w: 700, h: 100 }
    ],
    movingPlatforms: [
      { x: 460, y: 410, w: 140, h: 26, dx: 120, speed: 70 },
      { x: 1270, y: 380, w: 150, h: 26, dx: 110, speed: 85 },
      { x: 1970, y: 360, w: 150, h: 26, dx: 130, speed: 90 }
    ],
    enemies: [
      { x: 880, y: 402, range: 80 },
      { x: 1660, y: 402, range: 90 },
      { x: 2450, y: 402, range: 110 }
    ],
    stars: [
      { x: 220, y: 380 },
      { x: 530, y: 310 },
      { x: 880, y: 350 },
      { x: 1090, y: 380 },
      { x: 1350, y: 290 },
      { x: 1730, y: 380 },
      { x: 2050, y: 280 },
      { x: 2560, y: 380 }
    ],
    crates: [],
    bouncyPads: [
      { x: 1070, y: 415, w: 55, h: 25 }
    ],
    checkpoints: [
      { x: 800, y: 440 },
      { x: 1590, y: 440 }
    ],
    goal: { x: 2820, y: 440 },
    waterHazards: [
      { x: 420, y: 480, w: 320, h: 60 },
      { x: 1230, y: 480, w: 300, h: 60 },
      { x: 1940, y: 480, w: 330, h: 60 }
    ]
  },

  // ==========================================
  // LEVEL 4 (BOSS): Boulder Mountain (Stitch Screen 2)
  // ==========================================
  {
    id: 3,
    name: "Boulder Mountain",
    subtitle: "Boss Battle: Rocky The Giant Boulder",
    desc: "Rocky is fast and heavy! Trick him into slamming the sturdy bedrock walls, then stomp on his dizzy head!",
    isBossLevel: true,
    playerStart: { x: 140, y: 350 },
    platforms: [
      // Left Wall
      { x: 20, y: 150, w: 80, h: 390 },
      // Main Arena Floor
      { x: 100, y: 440, w: 1960, h: 100 },
      // Right Wall
      { x: 2060, y: 150, w: 80, h: 390 },
      // Elevated Safe Islands
      { x: 620, y: 310, w: 170, h: 32 },
      { x: 1350, y: 310, w: 170, h: 32 }
    ],
    bouncyPads: [
      { x: 440, y: 415, w: 55, h: 25 },
      { x: 1650, y: 415, w: 55, h: 25 }
    ],
    stars: [
      { x: 670, y: 250 },
      { x: 730, y: 250 },
      { x: 1400, y: 250 },
      { x: 1460, y: 250 },
      { x: 1070, y: 200 }
    ],
    boss: { x: 1100, y: 378 },
    checkpoints: [{ x: 220, y: 440 }],
    goal: null, // Victory triggered when boss is defeated
    crates: [],
    movingPlatforms: [],
    enemies: [],
    waterHazards: []
  }
];
