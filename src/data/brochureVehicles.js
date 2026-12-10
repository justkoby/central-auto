const trim = (name, year, range, battery, power, torque, weight, charging, features) => (
  { name, year, range, battery, power, torque, weight, charging, features }
);
const photo = (angle, caption) => ({ angle, caption });

export const brochureVehicles = [
  {
    id: 17, slug: 'seagull', make: 'BYD', model: 'Seagull', type: 'Hatchback', seats: 4,
    drive: 'Front-wheel drive', dimensions: '3,780 × 1,715 × 1,540 mm', wheelbase: '2,500 mm', tyres: '165/65 R15',
    photos: [photo('front', 'Exterior · Front three-quarter view'), photo('rear', 'Exterior · Rear three-quarter view')],
    trims: [trim('305 km Vitality', 2026, 305, 30.08, 55, 135, 1160, 'About 30 minutes (30–80%)',
      ['12.8-inch touchscreen', '7-inch instrument display', 'Rear parking sensors'])],
  },
  {
    id: 14, slug: 'dolphin', make: 'BYD', model: 'Dolphin', type: 'Hatchback', seats: 5,
    drive: 'Front-wheel drive', dimensions: '4,280 × 1,770 × 1,570 mm', wheelbase: '2,700 mm', tyres: '195/60 R16',
    photoNote: 'Illustrative vehicle renders. Equipment and finishes may vary by trim.',
    photos: [photo('front', 'Exterior · Front three-quarter view'), photo('cockpit', 'Interior · Steering wheel and centre touchscreen'), photo('seats', 'Interior · Front seats and centre console')],
    trims: [
      trim('420 km Freedom', 2025, 420, 45.12, 70, 180, 1435, '80 kW · about 25 minutes (30–80%)',
        ['12.8-inch rotating touchscreen', '8.8-inch instrument display', '360° camera']),
      trim('410 km Fashion', 2025, 410, 45.12, 130, 290, 1480, '80 kW · about 25 minutes (30–80%)',
        ['12.8-inch rotating touchscreen', 'Fixed panoramic roof with sunshade', 'Heated and ventilated front seats', '360° camera']),
    ],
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
    id: 20, slug: 'qin-l', make: 'BYD', model: 'Qin L EV', type: 'Sedan', seats: 5,
    drive: 'Rear-wheel drive', dimensions: '4,720 × 1,880 × 1,495 mm', wheelbase: '2,820 mm', tyres: '225/50 R18',
    photos: [photo('qin-family', 'Exterior · Qin family reference. Exact EV trim to be confirmed.')],
    trims: [trim('545 km Cloud Chassis', 2025, 545, 56.64, 160, 330, 1800, '103 kW · about 24 minutes (30–80%)',
      ['Panoramic sunroof', 'Heated and ventilated front seats', 'Variable damping'])],
  },
  {
    id: 11, slug: 'yuan-up', make: 'BYD', model: 'Yuan UP (Atto 2)', type: 'SUV', seats: 5,
    drive: 'Front-wheel drive', dimensions: '4,310 × 1,830 × 1,675 mm', wheelbase: '2,620 mm', tyres: '215/65 R16',
    photos: [photo('overhead', 'Exterior · Overhead view in parking-assistance illustration'), photo('parking', 'Details · Parking-assistance illustration')],
    trims: [
      trim('401 km Leading (Smart Driving)', 2025, 401, 45.12, 130, 290, 1540, '65 kW · about 30 minutes (30–80%)',
        ['12.8-inch rotating touchscreen', '8.8-inch instrument display', '16-inch alloy wheels']),
      trim('401 km Active (Flying Edition)', 2027, 401, 45.12, 70, 180, 1520, 'About 30 minutes (30–80%)',
        ['12.8-inch touchscreen', '8.8-inch instrument display', '16-inch steel wheels']),
    ],
  },
  {
    id: 13, slug: 'yuan-plus', make: 'BYD', model: 'Yuan Plus (Atto 3)', type: 'SUV', seats: 5,
    drive: 'Front-wheel drive', dimensions: '4,455 × 1,875 × 1,615 mm', wheelbase: '2,720 mm', tyres: '215/60 R17',
    photos: [photo('side', 'Exterior · Side profile'), photo('cockpit', 'Interior · Cockpit and centre screen')],
    trims: [trim('430 km Leading (Smart Driving)', 2025, 430, 49.92, 150, 310, 1625, '70 kW · about 30 minutes (30–80%)',
      ['12.8-inch rotating touchscreen', '360° camera', '17-inch alloy wheels'])],
  },
  {
    id: 21, slug: 'qiyuan-q06', make: 'Changan', model: 'Qiyuan Q06', type: 'SUV', seats: 5,
    drive: 'Rear-wheel drive', dimensions: '4,837 × 1,970 × 1,670 mm', wheelbase: '2,940 mm', tyres: '245/55 R19',
    photos: [photo('front', 'Exterior · Front three-quarter view'), photo('cabin', 'Interior · Cabin and dashboard')],
    trims: [trim('BEV 700 Zhixiang Edition', 2027, 700, 80.02, 245, 290, 2020, '9 minutes (30–80%)',
      ['Fixed panoramic roof with sunshade', 'Powered tailgate', '360° camera with transparent chassis view'])],
  },
];
