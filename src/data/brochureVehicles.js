const trim = (name, year, range, battery, power, torque, weight, charging, features) => (
  { name, year, range, battery, power, torque, weight, charging, features }
);
const photo = (angle, caption) => ({ angle, caption });

export const brochureVehicles = [
  {
    id: 14, slug: 'dolphin', make: 'BYD', model: 'Dolphin', type: 'Hatchback', seats: 5,
    rangeCycle: 'WLTP',
    boot: '345 L, or 1,310 L with the rear seats folded',
    hero: {
      video: '/assets/vehicles/dolphin/video.mp4',
      cutout: '/assets/vehicles/dolphin/cutout.png',
      subtitle: 'Electric hatchback',
    },
    photoNote: 'Colour photos are of the Dolphin.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        colors: [
          { name: 'White', swatch: '#c5ccd4', front: '/assets/vehicles/dolphin/colour-white.webp', side: '/assets/vehicles/dolphin/side-white.webp' },
          { name: 'Grey', swatch: '#54606c', front: '/assets/vehicles/dolphin/colour-grey.webp', side: '/assets/vehicles/dolphin/side-grey.webp' },
          { name: 'Black', swatch: '#1e1e24', front: '/assets/vehicles/dolphin/colour-black.webp', side: '/assets/vehicles/dolphin/side-black.webp' },
        ],
      },
      {
        type: 'banner',
        media: '/assets/vehicles/dolphin/coast.webp',
        title: 'Along the water.',
        text: 'Up to 427 km WLTP combined, and 7 seconds to 100 km/h.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/dolphin/rear.webp',
        title: 'The hatch, from behind.',
        text: '345 litres in the boot, or 1,310 litres with the rear seats folded.',
      },
    ],
    photos: [photo('front', 'Exterior · BYD Dolphin')],
    trims: [{
      ...trim('Dolphin', 2026, 427, null, 150, null, null, '100 kW · about 29 minutes (30–80%)',
        ['Blade Battery', 'Up to 427 km WLTP', '7 seconds to 100 km/h', '345 litres in the boot']),
      chargeMinutes: 29,
    }],
  },
  {
    id: 21, slug: 'dolphin-surf', make: 'BYD', model: 'Dolphin Surf', type: 'Hatchback', seats: null,
    rangeCycle: 'WLTP urban',
    screen: 10.1,
    boot: '308 L, or 1,037 L with the rear seats folded',
    hero: {
      video: '/assets/vehicles/dolphin-surf/video.mp4',
      cutout: '/assets/vehicles/dolphin-surf/cutout.png',
      subtitle: 'Compact electric city car',
    },
    photoNote: 'Colour photos are of the Dolphin Surf.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        colors: [
          { name: 'Lime', swatch: '#d6e24a', front: '/assets/vehicles/dolphin-surf/colour-lime.webp' },
          { name: 'Cream', swatch: '#efe4c4', front: '/assets/vehicles/dolphin-surf/colour-cream.webp' },
          { name: 'Blue', swatch: '#b7d6ea', front: '/assets/vehicles/dolphin-surf/colour-blue.webp' },
          { name: 'Black', swatch: '#2c3136', front: '/assets/vehicles/dolphin-surf/colour-black.webp' },
        ],
      },
      { type: 'clip', media: '/assets/vehicles/dolphin-surf/cabin.mp4' },
      {
        type: 'banner',
        media: '/assets/vehicles/dolphin-surf/charge.png',
        title: 'A charge that fits the day.',
        text: 'Up to 85 kW DC, about 22 minutes from 30 to 80 percent.',
      },
      {
        type: 'platform',
        media: '/assets/vehicles/dolphin-surf/chassis.webp',
        title: 'Battery, body, and drive',
        items: [
          ['/assets/vehicles/dolphin-surf/layers.webp', 'Blade Battery', 'The cells sit in a long, flat pack.'],
          ['/assets/vehicles/dolphin-surf/powertrain.webp', 'Electric drive', 'Motor and electronics in one unit, sized for a city car.'],
        ],
      },
      { type: 'clip', media: '/assets/vehicles/dolphin-surf/drive.mp4' },
    ],
    photos: [photo('front', 'Exterior · BYD Dolphin Surf')],
    trims: [{
      ...trim('Dolphin Surf', 2025, 507, null, null, null, null, '85 kW · about 22 minutes (30–80%)',
        ['Blade Battery', 'Up to 507 km WLTP urban', '10.1-inch rotating screen']),
      chargeMinutes: 22,
    }],
  },
  {
    id: 18, slug: 'sealion-05', make: 'BYD', model: 'Sealion 05 EV', type: 'SUV', seats: 5,
    drive: 'Rear-wheel drive', dimensions: '4,520 × 1,860 × 1,630 mm', wheelbase: '2,720 mm', tyres: '215/60 R17',
    photos: [photo('side', 'Exterior · Front three-quarter view'), photo('front', 'Exterior · Head-on view'), photo('cockpit', 'Interior · Dashboard and centre console')],
    trims: [
      trim('430 km Smart Navigation', 2025, 430, 50.05, 140, 330, 1670, null,
        ['12.8-inch touchscreen', 'Powered driver’s seat', '360° camera']),
      trim('520 km Smart Navigation', 2025, 520, 60.9, 160, 330, 1780, null,
        ['12.8-inch touchscreen', 'Fixed panoramic roof', 'Heated and ventilated front seats', '360° camera']),
    ],
  },
  {
    id: 19, slug: 'sealion-06', make: 'BYD', model: 'Sealion 06 EV', type: 'SUV', seats: 5,
    drive: 'Rear-wheel drive', dimensions: '4,810 × 1,920 × 1,675 mm', wheelbase: '2,820 mm', tyres: '235/50 R19',
    photos: [photo('rear', 'Exterior · Rear three-quarter view'), photo('cargo', 'Details · Boot loaded with luggage'), photo('tailgate', 'Details · Raised tailgate')],
    trims: [
      trim('520 km Pilot', 2025, 520, 65.28, 170, 330, 1920, null,
        ['15.6-inch touchscreen', 'Powered tailgate', '360° camera with transparent chassis view']),
      trim('605 km Pilot Plus', 2025, 605, 78.72, 180, 330, 2090, null,
        ['15.6-inch touchscreen', 'Fixed panoramic roof with electric sunshade', '12-speaker Dynaudio system', '50 W wireless phone charging']),
    ],
  },
  {
    id: 16, slug: 'sealion-7', make: 'BYD', model: 'Sealion 7', type: 'SUV', seats: 5,
    rangeCycle: 'WLTP',
    hero: {
      video: '/assets/vehicles/sealion-7/video.mp4',
      cutout: '/assets/vehicles/sealion-7/cutout.png',
      subtitle: 'Electric performance SUV',
    },
    photoNote: 'Colour and cabin photos are of the Sealion 7.',
    chapters: [
      {
        type: 'studio',
        dimensions: '/assets/vehicles/sealion-7/dimensions.png',
        colors: [
          { name: 'Blue', swatch: '#6d7e90', front: '/assets/vehicles/sealion-7/colour-grey.webp?v=3', side: '/assets/vehicles/sealion-7/side-blue.webp?v=3' },
          { name: 'Silver', swatch: '#d5d8dc', front: '/assets/vehicles/sealion-7/colour-white-rear.webp?v=3', side: '/assets/vehicles/sealion-7/side-silver.webp?v=3' },
          { name: 'White', swatch: '#f7f7f8', front: '/assets/vehicles/sealion-7/colour-white.webp?v=3', side: '/assets/vehicles/sealion-7/side-white.webp?v=3' },
          { name: 'Black', swatch: '#2c3136', front: '/assets/vehicles/sealion-7/colour-black.webp?v=3', side: '/assets/vehicles/sealion-7/side-grey.webp?v=3' },
        ],
      },
      { type: 'clip', media: '/assets/vehicles/sealion-7/film.mp4' },
      {
        type: 'split',
        media: '/assets/vehicles/sealion-7/interior.png',
        title: 'Burnt orange, from the driver’s seat.',
        text: 'A wide centre screen, sculpted front seats, and a cabin finished for everyday miles. Ask which of this equipment is on the vehicle supplied.',
      },
      {
        type: 'mosaic',
        items: [
          ['/assets/vehicles/sealion-7/cockpit.webp', 'Front seats and the centre screen'],
          ['/assets/vehicles/sealion-7/interior-wide.png', 'The cabin in burnt orange'],
          ['/assets/vehicles/sealion-7/heated.png', 'Heated front seats'],
          ['/assets/vehicles/sealion-7/rear-seats.webp', 'Quilted rear bench'],
        ],
      },
      {
        type: 'banner',
        media: '/assets/vehicles/sealion-7/siblings.png',
        title: 'Room across the back seat.',
        text: 'A bench for three, with light from the glasshouse above.',
      },
      {
        type: 'platform',
        media: '/assets/vehicles/sealion-7/battery.webp',
        title: 'Battery, body, and drive',
        items: [
          ['/assets/vehicles/sealion-7/layers.webp', 'Blade Battery', 'Long, flat cells stacked into the pack.'],
          ['/assets/vehicles/sealion-7/chassis.webp', 'Cell to body', 'The pack is part of the vehicle structure.'],
          ['/assets/vehicles/sealion-7/powertrain.webp', 'Electric drive', 'Motor, electronics, and reduction gear in one unit.'],
          ['/assets/vehicles/sealion-7/thermal.webp', 'Heat pump', 'Heating and cooling drawn from the platform.'],
        ],
      },
      { type: 'clip', media: '/assets/vehicles/sealion-7/drive.mp4' },
      {
        type: 'pair',
        items: [
          ['/assets/vehicles/sealion-7/driver.png', 'From the driver’s seat'],
          ['/assets/vehicles/sealion-7/key.png', 'A phone at the door mirror'],
        ],
      },
      { type: 'clip', media: '/assets/vehicles/sealion-7/zoom.mp4' },
    ],
    photos: [photo('front', 'Exterior · BYD Sealion 7')],
    trims: [trim('Sealion 7', 2025, 502, 82.5, null, null, null, null,
      ['Blade Battery', 'Up to 502 km WLTP', 'Five seats'])],
  },
  {
    id: 22, slug: 'atto-2', make: 'BYD', model: 'Atto 2', type: 'SUV', seats: null,
    rangeCycle: 'WLTP',
    screen: 15.6,
    boot: '400 L, or 1,340 L with the rear seats folded',
    hero: {
      video: '/assets/vehicles/atto-2/video.mp4',
      cutout: '/assets/vehicles/atto-2/cutout.png',
      subtitle: 'Electric compact SUV',
    },
    photoNote: 'Photos are of the Atto 2.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        dimensions: '/assets/vehicles/atto-2/dimensions.webp',
        colors: [
          { name: 'Grey', swatch: '#5d6368', front: '/assets/vehicles/atto-2/colour-grey.webp' },
        ],
      },
      { type: 'clip', media: '/assets/vehicles/atto-2/drive.mp4' },
      {
        type: 'split',
        media: '/assets/vehicles/atto-2/cockpit.webp',
        title: 'From the driver’s seat.',
        text: 'A floating centre screen and a raised view of the road ahead.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/atto-2/rear-seats.webp',
        title: 'Room across the back seat.',
        text: 'A bench with headroom, and light from the roof.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/atto-2/charge.webp',
        title: 'A stop to charge.',
        text: 'Pull in at the kerb and plug in.',
      },
      {
        type: 'platform',
        media: '/assets/vehicles/atto-2/chassis.webp',
        title: 'Battery, body, and drive',
        items: [
          ['/assets/vehicles/atto-2/blade.webp', 'Blade Battery', 'Long, flat cells stacked into the pack.'],
          ['/assets/vehicles/atto-2/body.webp', 'Cell to body', 'The pack is part of the vehicle structure.'],
          ['/assets/vehicles/atto-2/powertrain.webp', 'Electric drive', 'Motor and electronics in one unit.'],
          ['/assets/vehicles/atto-2/thermal.webp', 'Heat pump', 'Heating and cooling drawn from the platform.'],
        ],
      },
    ],
    photos: [photo('front', 'Exterior · BYD Atto 2')],
    trims: [trim('Atto 2', 2025, 312, null, null, null, null, null,
      ['Blade Battery', 'Up to 312 km WLTP', '15.6-inch screen', '7.9 seconds to 100 km/h'])],
  },
  {
    id: 23, slug: 'atto-3-evo', make: 'BYD', model: 'Atto 3 Evo', type: 'SUV', seats: null,
    rangeCycle: 'WLTP',
    drive: 'All-wheel drive',
    screen: 15.6,
    boot: '490 L, plus a 101 L front trunk',
    hero: {
      video: '/assets/vehicles/atto-3-evo/video.mp4',
      cutout: '/assets/vehicles/atto-3-evo/cutout.png',
      subtitle: 'Electric SUV',
    },
    photoNote: 'Photos are of the Atto 3 Evo.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        colors: [
          { name: 'Blue', swatch: '#1f3d73', front: '/assets/vehicles/atto-3-evo/colour-blue.webp' },
        ],
      },
      { type: 'clip', media: '/assets/vehicles/atto-3-evo/cabin.mp4' },
      {
        type: 'split',
        media: '/assets/vehicles/atto-3-evo/cockpit.webp',
        title: 'A screen within reach.',
        text: 'The centre display sits above a pad for the phone.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/atto-3-evo/charge.webp',
        title: 'A short stop to charge.',
        text: 'Up to 220 kW DC, about 25 minutes from 10 to 80 percent.',
      },
      {
        type: 'platform',
        media: '/assets/vehicles/atto-3-evo/chassis.webp',
        title: 'Battery, body, and drive',
        items: [
          ['/assets/vehicles/atto-3-evo/blade.webp', 'Blade Battery', 'Long, flat cells stacked into the pack.'],
          ['/assets/vehicles/atto-3-evo/floor.webp', 'Cell to body', 'The pack sits in the floor of the body.'],
          ['/assets/vehicles/atto-3-evo/powertrain.webp', 'Electric drive', 'Motor and electronics in one unit.'],
        ],
      },
    ],
    photos: [photo('front', 'Exterior · BYD Atto 3 Evo')],
    trims: [{
      ...trim('Atto 3 Evo', 2026, 510, null, 330, null, null, '220 kW · about 25 minutes (10–80%)',
        ['Blade Battery', 'Up to 510 km WLTP', '15.6-inch screen', '3.9 seconds to 100 km/h']),
      chargeMinutes: 25,
    }],
  },
  {
    id: 24, slug: 'seal', make: 'BYD', model: 'Seal', type: 'Sedan', seats: null,
    rangeCycle: 'WLTP',
    drive: 'All-wheel drive',
    screen: 15.6,
    boot: '400 L, plus a 53 L front trunk',
    hero: {
      video: '/assets/vehicles/seal/video.mp4',
      cutout: '/assets/vehicles/seal/cutout.png',
      subtitle: 'Electric saloon',
    },
    photoNote: 'Colour photos are of the Seal.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        dimensions: '/assets/vehicles/seal/dimensions.webp',
        colors: [
          { name: 'Blue', swatch: '#384860', front: '/assets/vehicles/seal/colour-blue.webp', side: '/assets/vehicles/seal/side-blue.webp' },
          { name: 'Grey', swatch: '#707080', front: '/assets/vehicles/seal/colour-grey.webp', side: '/assets/vehicles/seal/side-grey.webp' },
          { name: 'White', swatch: '#e7eaee', front: '/assets/vehicles/seal/colour-white.webp', side: '/assets/vehicles/seal/side-white.webp' },
          { name: 'Black', swatch: '#182028', front: '/assets/vehicles/seal/colour-black.webp', side: '/assets/vehicles/seal/side-black.webp' },
          { name: 'Red', swatch: '#880020', front: '/assets/vehicles/seal/colour-red.webp', side: '/assets/vehicles/seal/side-red.webp' },
          { name: 'Purple', swatch: '#606070', front: '/assets/vehicles/seal/colour-purple.webp', side: '/assets/vehicles/seal/side-purple.webp' },
        ],
      },
      { type: 'clip', media: '/assets/vehicles/seal/drive.mp4' },
      {
        type: 'split',
        media: '/assets/vehicles/seal/interior.webp',
        title: 'From the driver’s seat.',
        text: 'A wide centre screen, and a cabin finished for the long road.',
      },
      {
        type: 'pair',
        items: [
          ['/assets/vehicles/seal/cockpit.webp', 'The wheel and the centre screen'],
          ['/assets/vehicles/seal/seats.webp', 'Sport seats'],
        ],
      },
      {
        type: 'banner',
        media: '/assets/vehicles/seal/road.webp',
        title: 'Settled on the open road.',
        text: 'A low saloon, with up to 570 km WLTP to ask about.',
      },
      {
        type: 'platform',
        media: '/assets/vehicles/seal/chassis.webp',
        title: 'Battery, body, and drive',
        items: [
          ['/assets/vehicles/seal/floor.webp', 'Blade Battery', 'The pack lies flat between the axles.'],
          ['/assets/vehicles/seal/body.webp', 'Cell to body', 'The pack is part of the vehicle structure.'],
          ['/assets/vehicles/seal/powertrain.webp', 'Electric drive', 'Motor and electronics in one unit.'],
          ['/assets/vehicles/seal/itac.webp', 'Torque control', 'The drive can shift effort across the wheels.'],
        ],
      },
    ],
    photos: [photo('front', 'Exterior · BYD Seal')],
    trims: [{
      ...trim('Seal', 2026, 570, 82.5, 390, null, null, '150 kW · about 26 minutes (30–80%)',
        ['Blade Battery', 'Up to 570 km WLTP', '15.6-inch screen', '3.8 seconds to 100 km/h']),
      chargeMinutes: 26,
    }],
  },
  {
    id: 25, slug: 'han', make: 'BYD', model: 'Han', type: 'Sedan', seats: null,
    rangeCycle: 'WLTP',
    drive: 'All-wheel drive',
    screen: 15.6,
    boot: '410 L',
    hero: {
      video: '/assets/vehicles/han/video.mp4',
      cutout: '/assets/vehicles/han/cutout.png',
      subtitle: 'Electric saloon',
    },
    photoNote: 'Colour photos are of the Han.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        colors: [
          { name: 'Blue', swatch: '#0c348c', front: '/assets/vehicles/han/colour-blue.webp' },
        ],
      },
      {
        type: 'split',
        media: '/assets/vehicles/han/cockpit.webp',
        title: 'From the driver’s seat.',
        text: 'A 15.6-inch screen in a wide cabin.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/han/side.webp',
        title: 'A long, low saloon.',
        text: 'Up to 521 km WLTP combined, and 3.9 seconds to 100 km/h.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/han/charge.webp',
        title: 'Parked up to charge.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/han/blade.webp',
        title: 'Blade Battery.',
        text: 'Long, flat cells in the pack.',
      },
    ],
    photos: [photo('front', 'Exterior · BYD Han')],
    trims: [trim('Han', 2026, 521, null, 380, null, null, null,
      ['Blade Battery', 'Up to 521 km WLTP', 'Up to 662 km WLTP city', '15.6-inch screen', '3.9 seconds to 100 km/h'])],
  },
  {
    id: 26, slug: 'seal-u', make: 'BYD', model: 'Seal U', type: 'SUV', seats: null,
    rangeCycle: 'WLTP',
    boot: '425 L, or 1,440 L with the rear seats folded',
    hero: {
      video: '/assets/vehicles/seal-u/video.mp4',
      cutout: '/assets/vehicles/seal-u/cutout.png',
      subtitle: 'Electric SUV',
    },
    photoNote: 'Colour photos are of the Seal U.',
    chapters: [
      {
        type: 'studio',
        start: 0,
        colors: [
          { name: 'Blue', swatch: '#648caa', front: '/assets/vehicles/seal-u/colour-blue.webp' },
          { name: 'Black', swatch: '#0a0a14', front: '/assets/vehicles/seal-u/colour-black.webp' },
          { name: 'White', swatch: '#e7eaee', front: '/assets/vehicles/seal-u/colour-white.webp' },
          { name: 'Brown', swatch: '#6e5644', front: '/assets/vehicles/seal-u/colour-brown.webp' },
          { name: 'Dark grey', swatch: '#3c4650', front: '/assets/vehicles/seal-u/colour-grey.webp' },
          { name: 'Red', swatch: '#641414', front: '/assets/vehicles/seal-u/colour-red.webp' },
        ],
      },
      {
        type: 'banner',
        media: '/assets/vehicles/seal-u/coast.webp',
        title: 'On the coast road.',
        text: 'Up to 500 km WLTP combined.',
      },
      {
        type: 'split',
        media: '/assets/vehicles/seal-u/cockpit.webp',
        title: 'From the driver’s seat.',
        text: 'A wide centre screen, and a cabin finished for the long road.',
      },
      {
        type: 'pair',
        items: [
          ['/assets/vehicles/seal-u/seats.webp', 'Front seats'],
          ['/assets/vehicles/seal-u/rear.webp', 'Light across the back seat'],
        ],
      },
      {
        type: 'banner',
        media: '/assets/vehicles/seal-u/family.webp',
        title: 'Room for the outing.',
        text: '425 litres in the boot, or 1,440 litres with the rear seats folded.',
      },
    ],
    photos: [photo('front', 'Exterior · BYD Seal U')],
    trims: [trim('Seal U', 2026, 500, 87, null, null, null, null,
      ['Blade Battery', 'Up to 500 km WLTP', '87 kWh battery', 'Heat pump'])],
  },
  {
    id: 27, slug: 'tang', make: 'BYD', model: 'Tang', type: 'SUV', seats: 7,
    rangeCycle: 'WLTP',
    drive: 'All-wheel drive',
    screen: 15.6,
    hero: {
      video: '/assets/vehicles/tang/video.mp4',
      cutout: '/assets/vehicles/tang/cutout.png',
      subtitle: 'Seven-seat electric SUV',
    },
    photoNote: 'Colour photos are of the Tang.',
    chapters: [
      {
        type: 'studio',
        start: 1,
        colors: [
          { name: 'Black', swatch: '#141414', front: '/assets/vehicles/tang/colour-black.webp' },
          { name: 'Grey', swatch: '#32323c', front: '/assets/vehicles/tang/colour-grey.webp' },
          { name: 'White', swatch: '#e7eaee', front: '/assets/vehicles/tang/colour-white.webp' },
        ],
      },
      {
        type: 'banner',
        media: '/assets/vehicles/tang/road.webp',
        title: 'On the road.',
        text: 'Up to 530 km WLTP combined, and 4.9 seconds to 100 km/h.',
      },
      {
        type: 'split',
        media: '/assets/vehicles/tang/cabin.webp',
        title: 'From the driver’s seat.',
        text: 'A 15.6-inch screen that can turn.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/tang/seats.webp',
        title: 'Room for seven.',
      },
      {
        type: 'banner',
        media: '/assets/vehicles/tang/charge.webp',
        title: 'A short stop to charge.',
        text: '170 kW DC, about 30 minutes from 30 to 80 percent.',
      },
    ],
    photos: [photo('front', 'Exterior · BYD Tang')],
    trims: [{
      ...trim('Tang', 2026, 530, 108.8, null, null, null, '170 kW · about 30 minutes (30–80%)',
        ['Blade Battery', 'Seven seats', 'Up to 530 km WLTP', '15.6-inch screen', '4.9 seconds to 100 km/h']),
      chargeMinutes: 30,
    }],
  },
  {
    id: 20, slug: 'qin-l', make: 'BYD', model: 'Qin L EV', type: 'Sedan', seats: 5,
    drive: 'Rear-wheel drive', dimensions: '4,720 × 1,880 × 1,495 mm', wheelbase: '2,820 mm', tyres: '225/50 R18',
    photos: [photo('qin-family', 'Exterior · Qin L EV front three-quarter render')],
    trims: [trim('545 km Cloud Chassis', 2025, 545, 56.64, 160, 330, 1800, '103 kW · about 24 minutes (30–80%)',
      ['Panoramic sunroof', 'Heated and ventilated front seats', 'Variable damping'])],
  },
  {
    id: 28, slug: 'qiyuan-q06', make: 'Changan', model: 'Qiyuan Q06', type: 'SUV', seats: 5,
    drive: 'Rear-wheel drive', dimensions: '4,837 × 1,970 × 1,670 mm', wheelbase: '2,940 mm', tyres: '245/55 R19',
    photos: [photo('front', 'Exterior · Front three-quarter view'), photo('cabin', 'Interior · Cabin and dashboard')],
    trims: [trim('BEV 700 Zhixiang Edition', 2027, 700, 80.02, 245, 290, 2020, '9 minutes (30–80%)',
      ['Fixed panoramic roof with sunshade', 'Powered tailgate', '360° camera with transparent chassis view'])],
  },
];
