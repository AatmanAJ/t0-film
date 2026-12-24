/**
 * Where every effect sits. Frames are film frames (25 per second, 1,920 samples each) and mark the picture event the
 * sound belongs to; the mixer puts the recording's transient on that exact sample. Fast rolls fall between frames.
 *
 * Two families answer each other all the way through: dry ones (switches, keys, ratchet teeth) for type that lands,
 * wet ones (drops, plops, squeaks) for anything that stretches, pours or multiplies.
 */
import type { Ride } from "./dsp.ts";
import type { SoundName } from "./recordings.ts";

export interface Effect {
  readonly sound: SoundName;
  readonly frame: number;
  /** Peak level before mastering, in dBFS. */
  readonly level: number;
  readonly take?: number;
  /** Semitones, by varispeed. */
  readonly pitch?: number;
  /** Semitones it bends by its end: a drop that is pulled upwards. */
  readonly glide?: number;
  /** Seconds to keep, when the take's own length is too much. */
  readonly length?: number;
  /** -1 left to 1 right. */
  readonly pan?: number;
}

const hit = (sound: SoundName, frame: number, level: number, options: Partial<Effect> = {}): Effect => ({
  sound, frame, level, ...options,
});

interface Run {
  readonly level: number;
  /** Level of the last hit, when the run grows or fades. */
  readonly to?: number;
  /** Semitones of the first and last hit. */
  readonly pitch?: readonly [from: number, to: number];
  readonly glide?: number;
  readonly takes?: readonly number[];
  readonly length?: number;
  readonly pan?: readonly [from: number, to: number];
}

/** A run of the same material: a new take for every hit, so no two neighbours are the same recording. */
const run = (sound: SoundName, frames: readonly number[], { level, to = level, pitch = [0, 0], pan = [0, 0], takes, ...rest }: Run): Effect[] =>
  frames.map((frame, i) => {
    const u = frames.length > 1 ? i / (frames.length - 1) : 0;
    const between = ([a, b]: readonly [number, number]) => a + (b - a) * u;
    return { sound, frame, take: takes?.[i] ?? i, level: between([level, to]), pitch: between(pitch), pan: between(pan), ...rest };
  });

/** The film's signature: a drop pulled up into a squeak, over a hollow one that falls. */
const sparkle = (frame: number, level: number): Effect[] => [
  hit("drip", frame, level, { take: 2, pitch: 5, glide: 14 }),
  hit("squeak", frame + 0.5, level - 5, { take: 3, pitch: 5, glide: 8 }),
  hit("droplet", frame, level - 3, { take: 1, pitch: 2, glide: -7 }),
];

/** A mouse button goes down and comes up. */
const press = (down: number, up: number, level: number): Effect[] => [
  hit("mouse", down, level, { take: 0 }),
  hit("mouse", up, level - 4, { take: 1 }),
];

const OPENING: readonly Effect[] = [
  // "You're" shrinks away from the lens; the first green dash.
  hit("switch", 2.5, -17, { pan: -0.2 }),
  hit("click", 3.5, -24, { take: 1, pan: -0.2 }),
  hit("button", 11, -21),
  // The arrow turns its first corner and climbs past "scaling".
  ...run("drip", [20.75, 23.5, 25, 26.5], { level: -20, to: -17, pitch: [-2, 5], glide: 5, length: 0.12, pan: [0.4, 0] }),
  hit("click", 29, -15),
  // It pushes through to black.
  hit("plop", 36.75, -15, { pitch: -9, glide: 7 }),
  hit("plop", 41.75, -17, { take: 1, pitch: -5, glide: 9 }),
  hit("drip", 45, -19, { take: 3, pitch: -3, glide: 9 }),
  hit("click", 46.75, -17, { take: 2 }),
  hit("click", 53, -20, { take: 3, pitch: 2 }),
  hit("card", 57.25, -19, { pitch: 3 }),
];

const STACK: readonly Effect[] = [
  // "Scaling" is dealt out in copies.
  hit("plop", 66, -14, { take: 2, pan: -0.25 }),
  hit("key", 66, -17, { pan: -0.25 }),
  ...run("tooth", [68.25, 70.5], { level: -25, pan: [-0.1, 0.1] }),
  ...sparkle(72.5, -14),
  ...run("click", [78.3, 78.9, 81.5, 83, 84.75, 86], { level: -20, to: -17, pitch: [-2, 5], pan: [-0.35, 0.35] }),
  // The pile collapses into one word.
  hit("rise", 98, -23, { pitch: -3 }),
  hit("droplet", 92, -21, { take: 2, pitch: -8, glide: 16 }),
  hit("drip", 94.5, -19, { take: 1, pitch: -4, glide: 15 }),
  hit("swish", 96.5, -20, { pitch: 5 }),
];

const BUSINESS: readonly Effect[] = [
  hit("card", 99, -17, { take: 1 }),
  ...run("plop", [100.75, 103, 106.75], { level: -18, to: -20, pitch: [6, -2], glide: -4 }),
  // The white card fills the frame.
  hit("zipper", 119, -29, { pitch: 4, length: 0.3 }),
  ...run("drip", [121.75, 124.75, 126.75, 127.75], { level: -19, to: -17, pitch: [4, -3], glide: 6, length: 0.1 }),
];

const PROMPT: readonly Effect[] = [
  hit("squeak", 145.5, -27, { take: 2, pitch: 3, glide: 5, pan: 0.2 }),
  ...run("click", [146.75, 152, 154.5], { level: -20, pitch: [3, 6], pan: [-0.3, 0.3] }),
  // The camera is wound in to the box, tooth by tooth.
  ...run("tooth", [161.75, 163, 164, 165], { level: -30, to: -23, pitch: [-7, -4], pan: [0.3, 0.1] }),
  ...run("tooth", [166, 167, 168.25, 169.25, 170.25, 171.25], { level: -22, to: -21, takes: [4, 5, 6, 7, 8, 9], pitch: [-3, 2], pan: [0.1, -0.1] }),
  ...run("tooth", [172.25, 173.25, 174.25, 175.25, 176.5], { level: -23, to: -31, takes: [10, 11, 12, 13, 14], pitch: [3, 6], pan: [-0.1, -0.3] }),
  // It types, and types again.
  ...run("key", [183, 185.75, 186.5, 188.25, 190], { level: -17, to: -19, pitch: [0, 2] }),
  ...run("plop", [183, 186.5, 190], { level: -21, pitch: [3, 6], length: 0.08 }),
  hit("comb", 187.5, -27, { take: 1, length: 0.3 }),
  ...run("key", [202, 204.75, 207.75], { level: -17, to: -16, takes: [2, 3, 1], pan: [-0.3, 0.3] }),
  ...run("plop", [202, 210, 211.25], { level: -19, pitch: [2, -4], takes: [3, 4, 5], pan: [-0.2, 0.2] }),
  // "Optimize Finances", and it is crossed out.
  ...run("plop", [224, 225.25, 226.75, 229.25], { level: -16, to: -19, pitch: [7, 0], glide: -3, takes: [0, 6, 3, 1] }),
  hit("zipper", 232.5, -26, { pitch: 7, length: 0.28, pan: -0.25 }),
  ...run("tooth", [233.75, 234.75, 235.75, 237.75, 239], { level: -21, to: -19, takes: [15, 16, 17, 18, 19], pitch: [2, 7], pan: [-0.35, -0.1] }),
];

const CIRCLES: readonly Effect[] = [
  // "your" slides in and out.
  hit("droplet", 256.25, -15, { take: 3, pitch: 9, glide: -12 }),
  ...run("plop", [258, 260.25, 263.5, 265.25], { level: -17, to: -19, pitch: [4, -3], glide: 3, takes: [2, 5, 0, 4] }),
  hit("drip", 272.5, -18, { take: 1, pitch: -5, pan: 0.4 }),
  // Three words find their half circles.
  ...run("wood", [281.75, 284.25], { level: -17, pitch: [-1, 2], pan: [-0.15, 0.15] }),
  hit("plop", 286.5, -18, { take: 1, pitch: -6, glide: 4 }),
  hit("click", 287.75, -18, { take: 1 }),
  hit("riffle", 290.5, -27, { length: 0.35 }),
  ...run("click", [293.75, 297.5, 299.5], { level: -21, pan: [-0.3, 0.3] }),
  // The arrows between them.
  ...run("tooth", [302.5, 305.5, 306.5, 308.25, 311], { level: -21, takes: [0, 3, 6, 9, 12], pitch: [2, -2], pan: [0.45, -0.45] }),
  ...run("plop", [316, 318.5, 324], { level: -19, takes: [6, 0, 3], pitch: [5, 1], length: 0.09, pan: [-0.3, 0.3] }),
  ...run("key", [317.5, 321.25, 324], { level: -19, takes: [1, 2, 3], pan: [-0.2, 0.3] }),
  ...run("click", [336.25, 340.25, 342.75], { level: -15, to: -16, takes: [0, 3, 0], pan: [0.35, 0.35] }),
  // Crossed out in pink.
  hit("squeak", 346.25, -20, { take: 1, pitch: -3, length: 0.2, pan: 0.35 }),
  ...run("knock", [351.25, 352.25, 354], { level: -18, to: -16, pitch: [5, 2], length: 0.09, pan: [0.2, -0.35] }),
];

const PRE_AI: readonly Effect[] = [
  hit("click", 363, -16),
  hit("glass", 367, -23, { pitch: 7, length: 0.3 }),
  // The small circle closes, the small cross lands.
  hit("squeak", 370.25, -17, { take: 0, pitch: 2, glide: 9 }),
  ...run("droplet", [371.25, 373.75, 375.75], { level: -14, to: -16, takes: [1, 0, 1], pitch: [8, 1], glide: 5 }),
  ...run("click", [379.75, 381], { level: -20, takes: [2, 3], pan: [-0.3, 0.3] }),
  // Everything unravels.
  ...run("tooth", [384, 385.5, 387, 388.5, 390, 391.5], { level: -18, to: -21, takes: [20, 21, 22, 23, 0, 1], pitch: [5, -6], pan: [0.4, 0] }),
  hit("zipper", 384, -23, { pitch: 2, glide: -7 }),
  hit("click", 395.25, -18, { take: 1 }),
  hit("rise", 393, -23, { pitch: -3 }),
  // "the pre-AI era" goes together, and is struck through.
  ...run("key", [407.5, 408.25, 410.75, 412.75], { level: -19, pitch: [4, 7], length: 0.06, pan: [-0.3, 0.3] }),
  hit("comb", 415.25, -20, { length: 0.45 }),
  hit("squeak", 419.5, -18, { take: 2, pitch: 4, glide: -9 }),
  ...run("tooth", [422.75, 424.25, 426], { level: -23, to: -26, takes: [2, 4, 6], pitch: [0, -4] }),
];

const TIMELINE: readonly Effect[] = [
  hit("card", 431, -19, { pitch: -2, pan: 0.3 }),
  hit("plop", 436, -18, { take: 5, pitch: -7, pan: 0.3 }),
  ...run("bead", [439.5, 441], { level: -25, takes: [0, 1], pitch: [3, 5], length: 0.06 }),
  // The dashes march back a hundred years.
  ...run("wood", [449.75, 450.75, 453, 459], { level: -18, to: -16, pitch: [6, 2], length: 0.07, pan: [0.3, -0.3] }),
  // Three arrows reach up from 1920.
  ...run("switch", [465.5, 468.75, 471.75], { level: -20, takes: [0, 0, 0], pitch: [0, 4] }),
  ...run("plop", [465.5, 468.75, 471.75], { level: -22, pitch: [-6, -2] }),
  hit("click", 489.75, -23, { take: 2 }),
  // The lines rule themselves across.
  hit("plop", 500.25, -14, { take: 0, pitch: -6, glide: 6 }),
  ...run("drip", [502, 503.5, 505.25, 506.75, 508, 509, 511.75], { level: -18, to: -15, pitch: [-7, 5], glide: 2, length: 0.09, pan: [-0.4, 0.4] }),
  ...run("bubble", [522.75, 524.25, 527], { level: -21, to: -20, length: 0.065, pitch: [-3, 4], pan: [0.4, 0] }),
  ...run("bubble", [530.25, 533.5, 534.75], { level: -20, to: -19, takes: [4, 0, 1], length: 0.065, pitch: [0, 7], pan: [0, -0.4] }),
];

const SPREADSHEET: readonly Effect[] = [
  hit("droplet", 536, -17, { take: 2, pitch: -2, glide: 6 }),
  // Letters and figures drop into the headers.
  ...run("key", [538, 540, 542.75, 545], { level: -16, to: -17, pitch: [1, 4], pan: [-0.3, 0.25] }),
  ...press(563, 567, -16),
  ...run("card", [573, 576.75], { level: -21, pitch: [5, 7], length: 0.07, pan: [0.3, 0.3] }),
  // The cell is hauled up by hand and swings.
  ...run("plop", [581.5, 583.75, 585.75, 588.25, 590.75, 592, 594.5, 595.5], { level: -23, to: -20, pitch: [-9, 5], glide: 4, takes: [0, 1, 2, 3, 4, 5, 6, 0], pan: [0.35, -0.2] }),
  hit("click", 597.5, -16),
  ...sparkle(599.75, -17),
  hit("drip", 602, -19, { take: 4, pitch: 6, glide: 6 }),
  ...run("drip", [603.75, 605.25, 606.5, 607.75], { level: -17, to: -20, pitch: [4, -5], glide: -2, length: 0.1, pan: [0.1, 0.4] }),
  ...run("knock", [610, 613], { level: -23, pitch: [4, 1] }),
  // It turns pink, and so does everything else.
  hit("thud", 616, -15),
  ...run("bubble", [619.75, 622.75, 626.5, 632], { level: -22, to: -20, pitch: [-5, 6], glide: 3, pan: [-0.4, 0.4] }),
  ...run("drip", [621.25, 625.25, 627.75], { level: -21, to: -18, pitch: [-3, 4], glide: 8, length: 0.065, pan: [0.3, -0.3] }),
  ...run("click", [621.25, 625.25, 627.75], { level: -19, takes: [1, 3, 2], pan: [-0.4, 0.4] }),
  hit("bead", 635, -27, { take: 4, pitch: -5, length: 0.5 }),
  // The table snaps shut from the edges in.
  hit("squeak", 647, -18, { take: 2, pitch: -2, glide: 12, length: 0.22 }),
  ...run("key", [649.75, 651.25, 653.5, 655, 656], { level: -18, to: -14, pitch: [0, 6], length: 0.07, pan: [0.4, 0] }),
];

const REVEAL: readonly Effect[] = [
  // One green cell takes the whole frame.
  hit("rise", 672, -19, { pitch: -4 }),
  hit("thud", 673, -13, { pitch: -4 }),
  hit("gurgle", 671.5, -19, { take: 1, pitch: 2, glide: 8, length: 0.45 }),
  ...run("drip", [674.75, 676.75, 678.25, 680, 682.75], { level: -17, to: -15, pitch: [-4, 4], glide: 5, length: 0.12, pan: [-0.35, 0.35] }),
  // Sketches in the corners.
  hit("wood", 696.25, -15, { take: 4, pitch: -4, pan: -0.3 }),
  ...run("bubble", [699.5, 701.5, 703.25], { level: -22, to: -24, pitch: [3, 6], length: 0.07, pan: [0, 0.4] }),
  hit("comb", 705.25, -28, { take: 1, length: 0.35 }),
  // "T:0 is your AI accountant & finance team."
  ...run("key", [715.5, 717.25], { level: -19, pitch: [2, 4] }),
  ...run("drip", [719.25, 720.75, 722.25, 723.5], { level: -20, to: -17, pitch: [-6, 2], length: 0.07, pan: [-0.2, 0.2] }),
  hit("wood", 727.75, -19, { take: 2 }),
  hit("click", 730, -18, { take: 1 }),
  ...sparkle(732, -18),
  ...run("bubble", [737.75, 739.25, 740.5, 742, 743.25], { level: -22, to: -24, pitch: [8, -3], length: 0.08, pan: [-0.35, 0.1] }),
  ...run("key", [746, 748.75, 751, 751.75], { level: -15, to: -17, pitch: [-1, 2] }),
  hit("click", 755, -18, { take: 2 }),
  hit("knock", 755, -20, { take: 2 }),
  ...run("wood", [768.5, 771.75], { level: -19, pitch: [1, 3], pan: [-0.2, 0.2] }),
  hit("plop", 773, -16, { take: 6, pitch: -4 }),
  ...run("click", [775.25, 776.5, 781.75], { level: -16, to: -20, takes: [0, 1, 3] }),
];

const ROLES: readonly Effect[] = [
  // Dots gather into a plus, a pie, a chart, one square.
  hit("switch", 791.5, -14, { pitch: 5 }),
  hit("click", 793, -19, { take: 2, pitch: 3 }),
  hit("card", 802, -19, { take: 1, pitch: -5 }),
  hit("click", 810.5, -16, { take: 0, pan: -0.25 }),
  hit("wood", 810.5, -18, { take: 1, pitch: -2, pan: -0.25 }),
  hit("switch", 822.5, -16, { pitch: 3 }),
  hit("card", 828.5, -22, { pitch: 6, length: 0.06 }),
  hit("key", 840.5, -14),
  ...run("tooth", [841.5, 842.75], { level: -18, takes: [5, 6], pitch: [-3, -5] }),
  hit("bead", 844, -31, { take: 5, pitch: -7, length: 0.18 }),
];

const CONNECTED: readonly Effect[] = [
  hit("swish", 859.5, -23, { pitch: 1 }),
  hit("droplet", 861.5, -18, { take: 1, pitch: 1, glide: 5 }),
  ...run("drip", [863, 864.5], { level: -18, takes: [3, 0], pitch: [-2, 2] }),
  // The rings stretch out with their labels.
  ...run("squeak", [872, 875.5, 878.75], { level: -21, to: -18, takes: [3, 0, 3], pitch: [-2, 4], glide: 6, pan: [-0.3, 0.3] }),
  ...run("click", [884.75, 887], { level: -21, takes: [3, 1], pan: [0.35, 0.35] }),
  hit("drip", 889.5, -22, { take: 1, pitch: 2, pan: 0.3 }),
  // They fall away and leave a clock.
  hit("knock", 900.25, -15, { take: 1 }),
  hit("switch", 905, -16, { pitch: 2, pan: -0.3 }),
  ...run("click", [910.75, 911.5, 916.25, 917, 920], { level: -18, takes: [0, 2, 1, 3, 0], pan: [0.3, -0.3] }),
  ...run("drip", [909, 914, 918.5], { level: -23, pitch: [-5, 0], length: 0.09, pan: [0.3, -0.3] }),
  ...run("knock", [926.25, 929.5, 932.75], { level: -21, to: -23, pitch: [3, -1], pan: [0.3, 0.3] }),
];

const MAP: readonly Effect[] = [
  hit("switch", 941.5, -16),
  hit("wood", 944.75, -21, { take: 5, pitch: -3 }),
  // "your data": the records arrive in pairs.
  ...run("key", [955.25, 956.75], { level: -17, pitch: [2, 4], pan: [-0.35, -0.2] }),
  ...run("plop", [960.75, 963], { level: -16, takes: [2, 5], pitch: [-2, 2], glide: 5, pan: [0.1, 0.35] }),
  hit("click", 964.75, -20, { take: 1, pan: 0.4 }),
  ...run("bubble", [979.25, 981.5, 984.5], { level: -20, pitch: [2, 5], length: 0.07, pan: [0.2, 0.4] }),
  hit("click", 988, -23, { take: 3, pan: 0.3 }),
  ...run("plop", [1000, 1002.5, 1004.75], { level: -21, pitch: [-7, -4], pan: [-0.25, 0.25] }),
  // The camera dives to the sidebar, the hand clicks.
  hit("swish", 1012, -17, { pitch: 1 }),
  hit("riffle", 1008, -25, { pitch: 3, length: 0.6 }),
  ...press(1038, 1043, -12),
  hit("plop", 1046, -16, { take: 4, pitch: -5, glide: 3 }),
];

const CHAT: readonly Effect[] = [
  hit("card", 1066, -16, { pitch: 2 }),
  hit("swish", 1067.5, -24, { pitch: 7 }),
  hit("knock", 1073.75, -20, { take: 3, pan: -0.3 }),
  ...press(1087.75, 1090.5, -13),
  // The answer sets itself as a table.
  ...run("drip", [1097, 1098.5, 1100.5, 1103.25, 1104.5], { level: -20, to: -17, pitch: [-3, 4], length: 0.09, pan: [-0.1, 0.45] }),
  hit("click", 1113, -24, { take: 2 }),
  hit("wood", 1127.75, -23, { take: 0 }),
  // The chart rises.
  ...run("tooth", [1138.5, 1141.25, 1142.5, 1144.5, 1147.25], { level: -25, to: -22, takes: [7, 8, 9, 10, 11], pitch: [-4, 3], pan: [-0.3, 0.3] }),
];

/** The chart is flicked away and the wheel it sat on runs down under "run your business". */
const WHEEL = [1169.25, 1172, 1174.25, 1176.25, 1178, 1179.25, 1180.75, 1182.5, 1184.25, 1186, 1187.75, 1190, 1192.25, 1194.5, 1197.25, 1200.25, 1203.5, 1207.25, 1211.75, 1216.75];

const BOOKS: readonly Effect[] = [
  hit("swish", 1171, -19, { pitch: 4 }),
  ...run("tooth", WHEEL, { level: -22, to: -30, pitch: [3, -6], pan: [0.35, -0.35] }),
  hit("comb", 1171, -29, { pan: 0.2 }),
  ...run("seeds", [1172, 1186, 1200], { level: -22, to: -27, pan: [0.3, -0.3] }),
  hit("click", 1193, -20, { take: 1, pan: -0.3 }),
  hit("rise", 1213, -24, { pitch: -2 }),
  ...run("plop", [1218.75, 1220, 1221.75, 1226], { level: -21, pitch: [-2, -7], pan: [-0.3, 0.35] }),
  // "not your books."
  ...run("key", [1227, 1230, 1234], { level: -16, to: -15, pitch: [0, 3] }),
];

const FINALE: readonly Effect[] = [
  // The mark, and a loop of green thrown around the zero.
  ...run("click", [1260, 1265.25, 1266.5, 1269], { level: -15, to: -20, takes: [0, 0, 2, 3], pan: [-0.2, 0.2] }),
  hit("plop", 1260, -17, { take: 1, pitch: -5 }),
  hit("squeak", 1266, -26, { take: 2, pitch: 6, glide: 7, pan: 0.2 }),
  // "try it t0.ai": three keys.
  hit("click", 1284, -14),
  hit("key", 1284, -18),
  hit("key", 1287, -16, { take: 1, pitch: 2 }),
  hit("click", 1290, -14, { take: 2, pitch: 2 }),
  hit("key", 1290, -18, { take: 2, pitch: 4 }),
];

export const EFFECTS: readonly Effect[] = [
  ...OPENING, ...STACK, ...BUSINESS, ...PROMPT, ...CIRCLES, ...PRE_AI, ...TIMELINE, ...SPREADSHEET,
  ...REVEAL, ...ROLES, ...CONNECTED, ...MAP, ...CHAT, ...BOOKS, ...FINALE,
];

/** The effects' fader over the film, [seconds, dB]: the film opens almost silent, so they do too. */
export const EFFECTS_FADER: Ride = [[0, -11], [3.4, -8], [3.9, -1], [49, 0], [50, -5], [52.7, -5]];
