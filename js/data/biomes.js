/* Race biomes: atmosphere, lighting and terrain palette */

export const BIOMES = {
  city: {
    name: 'City',
    sky: 0x5a4a4e,
    ground: 0x8a6f5f,
    road: 0x453c44,
    edge: 0xf0e2b0,
    hemisphere: 1.2,
    directional: .8,
  },
  desert: {
    name: 'Desert',
    sky: 0xe8b970,
    ground: 0xd9b070,
    road: 0x5a4a3c,
    edge: 0xfff0c8,
    hemisphere: 1.5,
    directional: 1,
  },
  neon: {
    name: 'Neon Night',
    sky: 0x120a26,
    ground: 0x1a1433,
    road: 0x241f45,
    edge: 0xff4fd8,
    hemisphere: .5,
    directional: .35,
  },
  snow: {
    name: 'Snow',
    sky: 0xc4d6e6,
    ground: 0xeaf2f8,
    road: 0x56626d,
    edge: 0xffffff,
    hemisphere: 1.4,
    directional: .9,
  },
};
