// M1 smoke: the farm boots, the canvas is 360x640, six plots exist,
// three are unlocked, and the HUD scene runs alongside the farm.
export default [
  {
    name: 'farm scene starts',
    action: 'waitFor',
    expression: `game.scene.isActive('FarmScene')`,
    timeout: 10000,
  },
  {
    name: 'canvas is 360x640',
    action: 'expect',
    expect: {
      expression: `game.canvas.width + 'x' + game.canvas.height`,
      equals: '360x640',
    },
  },
  {
    name: 'six plots exist',
    action: 'expect',
    expect: { expression: `scene('FarmScene').plotViews.length`, equals: 6 },
  },
  {
    name: 'three plots are unlocked',
    action: 'expect',
    expect: {
      expression: `scene('FarmScene').plotViews.filter((p) => p.plot.unlocked).length`,
      equals: 3,
    },
  },
  {
    name: 'HUD scene is active',
    action: 'waitFor',
    expression: `game.scene.isActive('UIScene')`,
    timeout: 3000,
  },
  { name: 'farm', action: 'screenshot' },
];
