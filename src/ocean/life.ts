// Row-major order of the monochrome reference tiles in tide.webp. These are
// artistic forms, not an identification guide. Speeds are in CSS pixels/sec.
type Gait =
  | 'fan'
  | 'dart'
  | 'cruise'
  | 'glide'
  | 'ray'
  | 'paddle'
  | 'dive'
  | 'pulse'
  | 'drift'
  | 'jet'
  | 'crawl'
  | 'ribbon';
type Response = 'veer' | 'startle' | 'curious' | 'sink' | 'contract' | 'freeze';
type Profile = [
  form: string,
  gait: Gait,
  response: Response,
  length: number,
  pace: number,
  beatHz: number,
  bend: number,
  sway: number,
];

const raw: Profile[] = [
  ['Lionfish', 'fan', 'veer', 212, 19, 0.65, 0.057, 17],
  ['Silver arowana', 'cruise', 'startle', 216, 36, 1.1, 0.046, 9],
  ['Veiltail', 'fan', 'curious', 178, 24, 1.25, 0.082, 28],
  ['Siamese fighter', 'fan', 'curious', 191, 19, 0.86, 0.095, 22],
  ['Longnose butterfly', 'dart', 'startle', 151, 29, 1.6, 0.046, 24],
  ['Emperor angel', 'fan', 'veer', 192, 26, 1.14, 0.062, 15],
  ['Surgeonfish', 'dart', 'veer', 155, 42, 1.76, 0.058, 18],
  ['Reef bream', 'cruise', 'curious', 162, 34, 1.3, 0.047, 24],
  ['Pearl cichlid', 'fan', 'sink', 168, 23, 1.1, 0.05, 28],
  ['Spotted blenny', 'dart', 'freeze', 140, 31, 1.84, 0.083, 19],
  ['Silver minnow', 'dart', 'startle', 137, 51, 2.14, 0.075, 11],
  ['Marbled grouper', 'fan', 'freeze', 181, 22, 0.95, 0.065, 12],
  ['Chub', 'cruise', 'veer', 188, 37, 1.23, 0.075, 16],
  ['Spotfin butterfly', 'fan', 'curious', 165, 27, 1.35, 0.054, 31],
  ['Silver perch', 'dart', 'startle', 174, 45, 1.92, 0.066, 13],
  ['Reef wrasse', 'cruise', 'sink', 186, 33, 1.39, 0.06, 20],
  ['White shark', 'glide', 'veer', 301, 41, 0.61, 0.065, 18],
  ['Whale shark', 'glide', 'sink', 335, 29, 0.46, 0.069, 25],
  ['Tiger shark', 'glide', 'veer', 292, 45, 0.79, 0.071, 23],
  ['Bluefin', 'cruise', 'startle', 248, 61, 1.48, 0.044, 14],
  ['Barracuda', 'dart', 'freeze', 226, 52, 1.61, 0.043, 9],
  ['Sailfish', 'cruise', 'startle', 298, 58, 1.15, 0.05, 24],
  ['Jack', 'cruise', 'veer', 191, 48, 1.62, 0.056, 16],
  ['Dorado', 'glide', 'curious', 214, 39, 0.97, 0.061, 23],
  ['Atlantic salmon', 'cruise', 'startle', 236, 42, 1.38, 0.077, 14],
  ['Rainbow trout', 'dart', 'veer', 208, 38, 1.54, 0.084, 22],
  ['Snapper', 'fan', 'sink', 175, 31, 1.34, 0.057, 19],
  ['Mackerel', 'cruise', 'startle', 195, 53, 1.92, 0.064, 11],
  ['Herring', 'dart', 'startle', 163, 49, 2.04, 0.067, 14],
  ['Tarpon', 'cruise', 'veer', 231, 47, 1.36, 0.065, 26],
  ['Starry shark', 'glide', 'sink', 256, 34, 0.92, 0.074, 25],
  ['Manta', 'ray', 'veer', 283, 32, 0.44, 0.143, 26],
  ['Eagle ray', 'ray', 'sink', 281, 38, 0.57, 0.126, 19],
  ['Hawksbill turtle', 'paddle', 'curious', 197, 24, 0.55, 0.095, 23],
  ['Green turtle', 'paddle', 'sink', 222, 21, 0.42, 0.102, 17],
  ['Bottlenose dolphin', 'dive', 'curious', 256, 55, 0.89, 0.105, 48],
  ['Humpback', 'dive', 'sink', 338, 27, 0.35, 0.082, 34],
  ['Orca', 'dive', 'veer', 286, 49, 0.7, 0.092, 40],
  ['White dolphin', 'dive', 'curious', 243, 43, 0.75, 0.106, 34],
  ['Blue whale', 'glide', 'sink', 360, 28, 0.32, 0.075, 26],
  ['Fin whale', 'dive', 'veer', 330, 34, 0.38, 0.093, 31],
  ['Sea lion', 'dive', 'curious', 232, 46, 1.06, 0.083, 41],
  ['Manatee', 'glide', 'sink', 258, 21, 0.5, 0.064, 19],
  ['Narwhal', 'dive', 'veer', 301, 32, 0.46, 0.072, 42],
  ['Sea otter', 'paddle', 'curious', 202, 27, 0.79, 0.089, 27],
  ['Penguin', 'paddle', 'startle', 186, 51, 1.52, 0.066, 33],
  ['Moon jelly', 'pulse', 'contract', 230, 17, 0.42, 0.115, 14],
  ['Sea nettle', 'pulse', 'contract', 226, 19, 0.51, 0.136, 21],
  ['Compass jelly', 'pulse', 'veer', 211, 21, 0.47, 0.121, 26],
  ['Trailing jelly', 'pulse', 'contract', 241, 18, 0.35, 0.146, 24],
  ['Seahorse', 'drift', 'freeze', 175, 13, 1.05, 0.037, 27],
  ['Leafy sea dragon', 'drift', 'sink', 208, 15, 0.85, 0.045, 16],
  ['Squid', 'jet', 'startle', 234, 35, 0.63, 0.086, 26],
  ['Octopus', 'jet', 'contract', 189, 23, 0.44, 0.15, 21],
  ['Krill', 'jet', 'startle', 135, 28, 1.74, 0.074, 12],
  ['Glass prawn', 'jet', 'freeze', 164, 25, 1.18, 0.06, 18],
  ['Lobster', 'crawl', 'freeze', 181, 18, 1.2, 0.03, 6],
  ['Shore crab', 'crawl', 'startle', 142, 20, 1.78, 0.04, 5],
  ['Ribbon eel', 'ribbon', 'veer', 260, 37, 0.99, 0.081, 22],
  ['Moray', 'ribbon', 'freeze', 240, 29, 0.76, 0.073, 27],
  ['Garden eel', 'ribbon', 'sink', 225, 28, 1.16, 0.102, 20],
  ['Lamprey', 'ribbon', 'startle', 252, 42, 1.26, 0.082, 12],
  ['Bell jelly', 'pulse', 'contract', 195, 17, 0.61, 0.11, 21],
  ['Thimble jelly', 'pulse', 'contract', 166, 22, 0.75, 0.104, 13],
  ['Lantern jelly', 'pulse', 'veer', 183, 19, 0.56, 0.126, 31],
  ['Sea star', 'crawl', 'freeze', 124, 12, 0.21, 0.031, 5],
  ['Nautilus', 'drift', 'contract', 155, 14, 0.39, 0.042, 16],
  ['Scallop', 'jet', 'contract', 139, 19, 0.76, 0.05, 15],
  ['Tadpole', 'ribbon', 'startle', 142, 39, 2.17, 0.15, 29],
  ['Cuttlefish', 'jet', 'veer', 187, 31, 0.69, 0.081, 21],
  ['Spotted puffer', 'fan', 'freeze', 144, 17, 1.7, 0.07, 19],
  ['Zebra angelfish', 'fan', 'curious', 171, 22, 0.86, 0.058, 29],
  ['Striped marlin', 'cruise', 'veer', 257, 57, 1.45, 0.056, 13],
  ['Needlefish', 'dart', 'startle', 208, 59, 1.82, 0.067, 9],
  ['Tiger barb', 'dart', 'curious', 146, 41, 1.89, 0.077, 25],
  ['Pencilfish', 'dart', 'freeze', 159, 44, 2.28, 0.073, 9],
  ['Spotted dace', 'cruise', 'startle', 191, 43, 1.42, 0.058, 20],
  ['Longfin angel', 'fan', 'sink', 183, 21, 0.87, 0.082, 21],
  ['Striped discus', 'fan', 'curious', 153, 17, 1.21, 0.055, 15],
  ['Spotted sunfish', 'fan', 'veer', 161, 24, 1.03, 0.052, 16],
];

export const life = raw.map(
  ([form, gait, response, length, pace, beatHz, bend, sway]) => ({
    form,
    gait,
    response,
    length,
    pace,
    beatHz,
    bend,
    sway,
  }),
);
