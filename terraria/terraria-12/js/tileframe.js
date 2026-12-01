/* ============================================================
 * tileframe.js — GENERATED from TerrariaSRC/WorldGen.cs (TileFrame block branch + WallFrame)
 * and the tile flag tables in Main.cs. Do not hand-edit: re-run the generator.
 *   TileFrame  : WorldGen.cs lines 41220-46323 (non frame-important tiles, merge/slope/half-brick rules)
 *   WallFrame  : WorldGen.cs lines 39305-39885
 * ============================================================ */
'use strict';
const TF = {
  solid: new Uint8Array(251), solidTop: new Uint8Array(251), brick: new Uint8Array(251), mergeDirt: new Uint8Array(251),
  moss: new Uint8Array(251), stone: new Uint8Array(251), noAttach: new Uint8Array(251), frameImportant: new Uint8Array(251),
};
for (const [k, ids] of Object.entries({
  solid: [0,1,2,6,7,8,9,10,19,22,23,25,30,37,38,39,40,41,43,44,45,46,47,48,53,54,56,57,58,59,60,63,64,65,66,67,68,70,75,76,107,108,109,111,112,116,117,118,119,120,121,122,123,127,130,137,138,140,145,146,147,148,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,166,167,168,169,175,176,177,179,180,181,182,183,188,189,190,191,192,193,194,195,196,197,198,199,200,202,203,204,206,208,211,221,222,223,224,225,226,229,230,232,234,235,239,248,249,250], solidTop: [14,16,18,19,87,88,101,114,134,239], brick: [1,2,23,30,38,39,41,43,44,45,46,47,53,54,59,60,70,75,76,109,118,119,120,121,122,140,147,148,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,175,176,177,179,180,181,182,183,188,190,191,193,194,195,198,199,200,202,206,208,225,226,229,234,248,249,250], mergeDirt: [1,6,7,8,9,22,25,30,37,38,39,40,41,43,44,45,46,47,53,56,107,108,111,112,116,117,118,119,120,121,122,123,140,145,146,148,150,151,152,153,154,155,156,157,158,159,160,166,167,168,169,175,176,177,188,190,193,195,197,198,202,203,204,206,208,221,222,223,229,230,234],
  moss: [179,180,181,182,183], stone: [63,64,65,66,67,68,130,131], noAttach: [3,4,10,13,14,15,16,17,18,19,20,21,27,50,86,87,88,89,90,91,92,93,94,95,96,97,98,99,101,102,110,114,134,232], frameImportant: [3,4,5,10,11,12,13,14,15,16,17,18,19,20,21,24,26,27,28,29,31,33,34,35,36,42,50,55,61,71,72,73,74,77,78,79,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,110,113,114,125,126,128,129,132,133,134,135,136,137,138,139,141,142,143,144,149,165,170,171,172,173,174,178,184,185,186,187,201,207,209,210,212,215,216,217,218,219,220,227,228,231,233,235,236,237,238,239,240,241,242,243,244,245,246,247],
})) for (const i of ids) TF[k][i] = 1;

let mergeUp = false, mergeDown = false, mergeLeft = false, mergeRight = false;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a));
const TF_OK = (x, y) => x >= 0 && y >= 0 && x < World.W && y < World.H;
const TF_I = (x, y) => y * World.W + x;
/* Tile accessors over World arrays (see world.js). Inactive tiles read type 0 like the source's default Tile. */
const G_active = (x, y) => TF_OK(x, y) && World.tile[TF_I(x, y)] !== AIR;
const G_nactive = G_active;
const G_type = (x, y) => { const t = TF_OK(x, y) ? World.tile[TF_I(x, y)] : AIR; return t === AIR ? 0 : t; };
const G_color = () => 0;
const G_wall = (x, y) => TF_OK(x, y) ? World.wall[TF_I(x, y)] : 0;
const G_frameX = (x, y) => World.fx[TF_I(x, y)];
const G_frameY = (x, y) => World.fy[TF_I(x, y)];
const G_halfBrick = (x, y) => TF_OK(x, y) ? World.hb[TF_I(x, y)] : 0;
const G_slope = (x, y) => TF_OK(x, y) ? World.sl[TF_I(x, y)] : 0;
const G_frameNumber = (x, y) => World.fn[TF_I(x, y)];
const G_wallFrameX = (x, y) => World.wfx[TF_I(x, y)];
const G_wallFrameY = (x, y) => World.wfy[TF_I(x, y)];
const G_wallFrameNumber = (x, y) => World.wfn[TF_I(x, y)];
const S_type = (x, y, v) => { World.tile[TF_I(x, y)] = v; };
const S_frameX = (x, y, v) => { World.fx[TF_I(x, y)] = v; };
const S_frameY = (x, y, v) => { World.fy[TF_I(x, y)] = v; };
const S_halfBrick = (x, y, v) => { World.hb[TF_I(x, y)] = v ? 1 : 0; };
const S_slope = (x, y, v) => { World.sl[TF_I(x, y)] = v; };
const S_color = () => {};
const S_wallColor = () => {};
const S_frameNumber = (x, y, v) => { World.fn[TF_I(x, y)] = v; };
const S_wallFrameX = (x, y, v) => { World.wfx[TF_I(x, y)] = v; };
const S_wallFrameY = (x, y, v) => { World.wfy[TF_I(x, y)] = v; };
const S_wallFrameNumber = (x, y, v) => { World.wfn[TF_I(x, y)] = v; };
/* hooks into the existing JS kill/placement code */
function TF_killTile(x, y) { if (typeof killTile === 'function') killTile(x, y); }
function TF_cactusFrame() {}          // cactus (80) framing: TODO, frame-important branch
function TF_checkOnTable1x1() {}

/* WorldGen.TileFrame — block branch. Frame-important objects keep the frames set at placement. */
function TileFrame(i, j, resetFrame, noBreak) {
  if (!(i > 5 && j > 5 && i < World.W - 5 && j < World.H - 5)) return;
  if (!G_active(i, j)) { S_halfBrick(i, j, 0); S_slope(i, j, 0); return; }
  if (noBreak && TF.frameImportant[World.tile[TF_I(i, j)]] && World.tile[TF_I(i, j)] !== 4) return;
  let num = World.tile[TF_I(i, j)];
  if (TF.stone[num]) num = 1;
  if (TF.frameImportant[World.tile[TF_I(i, j)]]) return;
  let frameX = G_frameX(i, j), frameY = G_frameY(i, j);
  const rectangle = { X: -1, Y: -1 };
  {
							let num42 = -1;
							let num43 = -1;
							let num44 = -1;
							let num45 = -1;
							let num46 = -1;
							let num47 = -1;
							let num48 = -1;
							let num49 = -1;
							if (true && G_active(i - 1, j))
							{
								if (TF.stone[G_type(i - 1, j)])
								{
									num45 = 1;
								}
								else
								{
									num45 = G_type(i - 1, j);
								}
								if (G_slope(i - 1, j) == 1)
								{
									num45 = -1;
								}
							}
							if (true && G_active(i + 1, j))
							{
								if (TF.stone[G_type(i + 1, j)])
								{
									num46 = 1;
								}
								else
								{
									num46 = G_type(i + 1, j);
								}
								if (G_slope(i + 1, j) == 2)
								{
									num46 = -1;
								}
							}
							if (true && G_active(i, j - 1))
							{
								if (TF.stone[G_type(i, j - 1)])
								{
									num43 = 1;
								}
								else
								{
									num43 = G_type(i, j - 1);
								}
							}
							if (true && G_active(i, j + 1))
							{
								if (TF.stone[G_type(i, j + 1)])
								{
									num48 = 1;
								}
								else
								{
									num48 = G_type(i, j + 1);
								}
								if (G_slope(i, j + 1) == 1 || G_slope(i, j + 1) == 2)
								{
									num48 = -1;
								}
							}
							if (true && G_active(i - 1, j - 1))
							{
								if (TF.stone[G_type(i - 1, j - 1)])
								{
									num42 = 1;
								}
								else
								{
									num42 = G_type(i - 1, j - 1);
								}
							}
							if (true && G_active(i + 1, j - 1))
							{
								if (TF.stone[G_type(i + 1, j - 1)])
								{
									num44 = 1;
								}
								else
								{
									num44 = G_type(i + 1, j - 1);
								}
							}
							if (true && G_active(i - 1, j + 1))
							{
								if (TF.stone[G_type(i - 1, j + 1)])
								{
									num47 = 1;
								}
								else
								{
									num47 = G_type(i - 1, j + 1);
								}
							}
							if (true && G_active(i + 1, j + 1))
							{
								if (TF.stone[G_type(i + 1, j + 1)])
								{
									num49 = 1;
								}
								else
								{
									num49 = G_type(i + 1, j + 1);
								}
							}
							if (G_slope(i, j) == 2)
							{
								num43 = -1;
								num45 = -1;
							}
							if (G_slope(i, j) == 1)
							{
								num43 = -1;
								num46 = -1;
							}
							if (num == 147)
							{
								if (num43 > -1 && TF.brick[num43] && num43 != 161 && num43 != 163 && num43 != 164 && num43 != 200 && num43 != 200 && num43 != 224)
								{
									num43 = num;
								}
								if (num48 > -1 && TF.brick[num48] && num48 != 161 && num48 != 163 && num48 != 164 && num48 != 200 && num48 != 224)
								{
									num48 = num;
								}
								if (num45 > -1 && TF.brick[num45] && num45 != 161 && num45 != 163 && num45 != 164 && num45 != 200 && num45 != 224)
								{
									num45 = num;
								}
								if (num46 > -1 && TF.brick[num46] && num46 != 161 && num46 != 163 && num46 != 164 && num46 != 200 && num46 != 224)
								{
									num46 = num;
								}
								if (num42 > -1 && TF.brick[num42] && num42 != 161 && num42 != 163 && num42 != 164 && num42 != 200 && num42 != 224)
								{
									num42 = num;
								}
								if (num44 > -1 && TF.brick[num44] && num44 != 161 && num44 != 163 && num44 != 164 && num44 != 200 && num44 != 224)
								{
									num44 = num;
								}
								if (num47 > -1 && TF.brick[num47] && num47 != 161 && num47 != 163 && num47 != 164 && num47 != 200 && num47 != 224)
								{
									num47 = num;
								}
								if (num49 > -1 && TF.brick[num49] && num49 != 161 && num49 != 163 && num49 != 164 && num49 != 200 && num49 != 224)
								{
									num49 = num;
								}
							}
							else
							{
								if (num == 161 || num == 163 || num == 164 || num == 200)
								{
									if (num43 > -1 && TF.brick[num43] && num43 != 147)
									{
										num43 = num;
									}
									if (num48 > -1 && TF.brick[num48] && num48 != 147)
									{
										num48 = num;
									}
									if (num45 > -1 && TF.brick[num45] && num45 != 147)
									{
										num45 = num;
									}
									if (num46 > -1 && TF.brick[num46] && num46 != 147)
									{
										num46 = num;
									}
									if (num42 > -1 && TF.brick[num42] && num42 != 147)
									{
										num42 = num;
									}
									if (num44 > -1 && TF.brick[num44] && num44 != 147)
									{
										num44 = num;
									}
									if (num47 > -1 && TF.brick[num47] && num47 != 147)
									{
										num47 = num;
									}
									if (num49 > -1 && TF.brick[num49] && num49 != 147)
									{
										num49 = num;
									}
								}
								else
								{
									if (TF.brick[num])
									{
										if (num == 60 || num == 70)
										{
											if (num43 > -1 && num43 != 59 && TF.brick[num43])
											{
												num43 = num;
											}
											if (num48 > -1 && num48 != 59 && TF.brick[num48])
											{
												num48 = num;
											}
											if (num45 > -1 && num45 != 59 && TF.brick[num45])
											{
												num45 = num;
											}
											if (num46 > -1 && num46 != 59 && TF.brick[num46])
											{
												num46 = num;
											}
											if (num42 > -1 && num42 != 59 && TF.brick[num42])
											{
												num42 = num;
											}
											if (num44 > -1 && num44 != 59 && TF.brick[num44])
											{
												num44 = num;
											}
											if (num47 > -1 && num47 != 59 && TF.brick[num47])
											{
												num47 = num;
											}
											if (num49 > -1 && num49 != 59 && TF.brick[num49])
											{
												num49 = num;
											}
										}
										else
										{
											if (num43 > -1 && TF.brick[num43])
											{
												num43 = num;
											}
											if (num48 > -1 && TF.brick[num48])
											{
												num48 = num;
											}
											if (num45 > -1 && TF.brick[num45])
											{
												num45 = num;
											}
											if (num46 > -1 && TF.brick[num46])
											{
												num46 = num;
											}
											if (num42 > -1 && TF.brick[num42])
											{
												num42 = num;
											}
											if (num44 > -1 && TF.brick[num44])
											{
												num44 = num;
											}
											if (num47 > -1 && TF.brick[num47])
											{
												num47 = num;
											}
											if (num49 > -1 && TF.brick[num49])
											{
												num49 = num;
											}
										}
									}
								}
							}
							if ((num == 1 || TF.moss[num]) && num48 == 165)
							{
								if (G_frameY(i, j + 1) == 72)
								{
									num48 = 1;
								}
								else
								{
									if (G_frameY(i, j + 1) == 0)
									{
										num48 = 1;
									}
								}
							}
							if ((num == 1 || TF.moss[num]) && num43 == 165)
							{
								if (G_frameY(i, j - 1) == 90)
								{
									num43 = 1;
								}
								else
								{
									if (G_frameY(i, j - 1) == 54)
									{
										num43 = 1;
									}
								}
							}
							if (num == 225)
							{
								if (num48 == 165)
								{
									num48 = num;
								}
								if (num43 == 165)
								{
									num43 = num;
								}
							}
							if (num == 25 && num48 == 165 && G_frameY(i, j + 1) < 36)
							{
								num48 = 25;
							}
							if (num == 25 && num43 == 165 && G_frameY(i, j - 1) >= 36)
							{
								num43 = 25;
							}
							if (num == 117 && num48 == 165 && G_frameY(i, j + 1) < 36)
							{
								num48 = 117;
							}
							if (num == 117 && num43 == 165 && G_frameY(i, j - 1) >= 36)
							{
								num43 = 117;
							}
							if (num == 200 && num48 == 165)
							{
								num48 = 200;
							}
							if (num == 161 && num48 == 165)
							{
								num48 = 161;
							}
							if (num == 163 && num48 == 165)
							{
								num48 = 163;
							}
							if (num == 164 && num48 == 165)
							{
								num48 = 164;
							}
							if (G_slope(i, j) != 0 && num48 > -1)
							{
								num48 = num;
							}
							if (num43 > -1 && G_slope(i, j - 1) != 0)
							{
								num43 = num;
							}
							if (num == 124)
							{
								if (num43 > -1 && TF.solid[num43])
								{
									num43 = num;
								}
								if (num48 > -1 && TF.solid[num48])
								{
									num48 = num;
								}
							}
							if (num43 > -1 && G_halfBrick(i, j - 1))
							{
								num43 = num;
							}
							if (num45 > -1 && G_halfBrick(i - 1, j))
							{
								if (G_halfBrick(i, j))
								{
									num45 = num;
								}
								else
								{
									if (G_type(i - 1, j) != num)
									{
										num45 = -1;
									}
								}
							}
							if (num46 > -1 && G_halfBrick(i + 1, j))
							{
								if (G_halfBrick(i, j))
								{
									num46 = num;
								}
								else
								{
									if (G_type(i + 1, j) != num)
									{
										num46 = -1;
									}
								}
							}
							if (G_halfBrick(i, j))
							{
								if (num45 != num)
								{
									num45 = -1;
								}
								if (num46 != num)
								{
									num46 = -1;
								}
								num43 = -1;
							}
							if (true && G_halfBrick(i, j + 1))
							{
								num48 = -1;
							}
							if (!TF.solid[num])
							{
								if (num == 49)
								{
									TF_checkOnTable1x1(i, j, (num));
									return;
								}
								if (num == 80)
								{
									TF_cactusFrame(i, j);
									return;
								}
							}
							mergeUp = false;
							mergeDown = false;
							mergeLeft = false;
							mergeRight = false;
							let num50;
							if (resetFrame)
							{
								num50 = rnd(0, 3);
								S_frameNumber(i, j, num50);
							}
							else
							{
								num50 = S_frameNumber(i, j, );
							}
							if (num == 0)
							{
								if (num43 >= 0 && TF.mergeDirt[num43])
								{
									TileFrame(i, j - 1, false, false);
									if (mergeDown)
									{
										num43 = num;
									}
								}
								else
								{
									if (num43 == 147)
									{
										TileFrame(i, j - 1, false, false);
										if (mergeDown)
										{
											num43 = num;
										}
									}
								}
								if (num48 >= 0 && TF.mergeDirt[num48])
								{
									TileFrame(i, j + 1, false, false);
									if (mergeUp)
									{
										num48 = num;
									}
								}
								else
								{
									if (num48 == 147)
									{
										TileFrame(i, j + 1, false, false);
										if (mergeUp)
										{
											num48 = num;
										}
									}
								}
								if (num45 >= 0 && TF.mergeDirt[num45])
								{
									TileFrame(i - 1, j, false, false);
									if (mergeRight)
									{
										num45 = num;
									}
								}
								else
								{
									if (num45 == 147)
									{
										TileFrame(i - 1, j, false, false);
										if (mergeRight)
										{
											num45 = num;
										}
									}
								}
								if (num46 >= 0 && TF.mergeDirt[num46])
								{
									TileFrame(i + 1, j, false, false);
									if (mergeLeft)
									{
										num46 = num;
									}
								}
								else
								{
									if (num46 == 147)
									{
										TileFrame(i + 1, j, false, false);
										if (mergeLeft)
										{
											num46 = num;
										}
									}
								}
								if (num43 == 2 || num43 == 23 || num43 == 109 || num43 == 199)
								{
									num43 = num;
								}
								if (num48 == 2 || num48 == 23 || num48 == 109 || num48 == 199)
								{
									num48 = num;
								}
								if (num45 == 2 || num45 == 23 || num45 == 109 || num45 == 199)
								{
									num45 = num;
								}
								if (num46 == 2 || num46 == 23 || num46 == 109 || num46 == 199)
								{
									num46 = num;
								}
								if (num42 >= 0 && TF.mergeDirt[num42])
								{
									num42 = num;
								}
								else
								{
									if (num42 == 2 || num42 == 23 || num42 == 109 || num42 == 199)
									{
										num42 = num;
									}
								}
								if (num44 >= 0 && TF.mergeDirt[num44])
								{
									num44 = num;
								}
								else
								{
									if (num44 == 2 || num44 == 23 || num44 == 109 || num44 == 199)
									{
										num44 = num;
									}
								}
								if (num47 >= 0 && TF.mergeDirt[num47])
								{
									num47 = num;
								}
								else
								{
									if (num47 == 2 || num47 == 23 || num47 == 109 || num47 == 199)
									{
										num47 = num;
									}
								}
								if (num49 >= 0 && TF.mergeDirt[num49])
								{
									num49 = num;
								}
								else
								{
									if (num49 == 2 || num49 == 23 || num49 == 109 || num49 == 199)
									{
										num49 = num;
									}
								}
								let arg_313B_0 = World.rockLayer;
								if (num43 == 59)
								{
									num43 = -2;
								}
								if (num48 == 59)
								{
									num48 = -2;
								}
								if (num45 == 59)
								{
									num45 = -2;
								}
								if (num46 == 59)
								{
									num46 = -2;
								}
								if (num42 == 59)
								{
									num42 = -2;
								}
								if (num44 == 59)
								{
									num44 = -2;
								}
								if (num47 == 59)
								{
									num47 = -2;
								}
								if (num49 == 59)
								{
									num49 = -2;
								}
								if (num43 == 191)
								{
									num43 = num;
								}
								if (num48 == 191)
								{
									num48 = num;
								}
								if (num45 == 191)
								{
									num45 = num;
								}
								if (num46 == 191)
								{
									num46 = num;
								}
								if (num42 == 191)
								{
									num42 = num;
								}
								if (num44 == 191)
								{
									num44 = num;
								}
								if (num47 == 191)
								{
									num47 = num;
								}
								if (num49 == 191)
								{
									num49 = num;
								}
							}
							else
							{
								if (num == 213)
								{
									if (num43 >= 0 && TF.solid[num43] && !TF.solidTop[num43])
									{
										num43 = num;
									}
									if (num48 >= 0 && TF.solid[num48])
									{
										num48 = num;
									}
									if (num43 != num)
									{
										if (num45 >= 0 && TF.solid[num45])
										{
											num45 = num;
										}
										if (num46 >= 0 && TF.solid[num46])
										{
											num46 = num;
										}
									}
								}
								if (TF.mergeDirt[num])
								{
									if (num43 == 0)
									{
										num43 = -2;
									}
									if (num48 == 0)
									{
										num48 = -2;
									}
									if (num45 == 0)
									{
										num45 = -2;
									}
									if (num46 == 0)
									{
										num46 = -2;
									}
									if (num42 == 0)
									{
										num42 = -2;
									}
									if (num44 == 0)
									{
										num44 = -2;
									}
									if (num47 == 0)
									{
										num47 = -2;
									}
									if (num49 == 0)
									{
										num49 = -2;
									}
									if (num == 1)
									{
										if (j > World.rockLayer)
										{
											if (num43 == 59)
											{
												TileFrame(i, j - 1, false, false);
												if (mergeDown)
												{
													num43 = num;
												}
											}
											if (num48 == 59)
											{
												TileFrame(i, j + 1, false, false);
												if (mergeUp)
												{
													num48 = num;
												}
											}
											if (num45 == 59)
											{
												TileFrame(i - 1, j, false, false);
												if (mergeRight)
												{
													num45 = num;
												}
											}
											if (num46 == 59)
											{
												TileFrame(i + 1, j, false, false);
												if (mergeLeft)
												{
													num46 = num;
												}
											}
											if (num42 == 59)
											{
												num42 = num;
											}
											if (num44 == 59)
											{
												num44 = num;
											}
											if (num47 == 59)
											{
												num47 = num;
											}
											if (num49 == 59)
											{
												num49 = num;
											}
										}
										if (num43 == 57)
										{
											TileFrame(i, j - 1, false, false);
											if (mergeDown)
											{
												num43 = num;
											}
										}
										if (num48 == 57)
										{
											TileFrame(i, j + 1, false, false);
											if (mergeUp)
											{
												num48 = num;
											}
										}
										if (num45 == 57)
										{
											TileFrame(i - 1, j, false, false);
											if (mergeRight)
											{
												num45 = num;
											}
										}
										if (num46 == 57)
										{
											TileFrame(i + 1, j, false, false);
											if (mergeLeft)
											{
												num46 = num;
											}
										}
										if (num42 == 57)
										{
											num42 = num;
										}
										if (num44 == 57)
										{
											num44 = num;
										}
										if (num47 == 57)
										{
											num47 = num;
										}
										if (num49 == 57)
										{
											num49 = num;
										}
									}
								}
								else
								{
									if (num == 58 || num == 76 || num == 75)
									{
										if (num43 == 57)
										{
											num43 = -2;
										}
										if (num48 == 57)
										{
											num48 = -2;
										}
										if (num45 == 57)
										{
											num45 = -2;
										}
										if (num46 == 57)
										{
											num46 = -2;
										}
										if (num42 == 57)
										{
											num42 = -2;
										}
										if (num44 == 57)
										{
											num44 = -2;
										}
										if (num47 == 57)
										{
											num47 = -2;
										}
										if (num49 == 57)
										{
											num49 = -2;
										}
									}
									else
									{
										if (num == 211)
										{
											if (num43 == 60)
											{
												num43 = 59;
											}
											if (num48 == 60)
											{
												num48 = 59;
											}
											if (num45 == 60)
											{
												num45 = 59;
											}
											if (num46 == 60)
											{
												num46 = 59;
											}
											if (num43 == 59)
											{
												num43 = -2;
											}
											if (num48 == 59)
											{
												num48 = -2;
											}
											if (num45 == 59)
											{
												num45 = -2;
											}
											if (num46 == 59)
											{
												num46 = -2;
											}
											if (num42 == 59)
											{
												num42 = -2;
											}
											if (num44 == 59)
											{
												num44 = -2;
											}
											if (num47 == 59)
											{
												num47 = -2;
											}
											if (num49 == 59)
											{
												num49 = -2;
											}
										}
										else
										{
											if (num == 225 || num == 226)
											{
												if (num43 == 59)
												{
													num43 = -2;
												}
												if (num48 == 59)
												{
													num48 = -2;
												}
												if (num45 == 59)
												{
													num45 = -2;
												}
												if (num46 == 59)
												{
													num46 = -2;
												}
												if (num42 == 59)
												{
													num42 = -2;
												}
												if (num44 == 59)
												{
													num44 = -2;
												}
												if (num47 == 59)
												{
													num47 = -2;
												}
												if (num49 == 59)
												{
													num49 = -2;
												}
											}
											else
											{
												if (num == 59)
												{
													if (j > World.rockLayer)
													{
														if (num43 == 1)
														{
															num43 = -2;
														}
														if (num48 == 1)
														{
															num48 = -2;
														}
														if (num45 == 1)
														{
															num45 = -2;
														}
														if (num46 == 1)
														{
															num46 = -2;
														}
														if (num42 == 1)
														{
															num42 = -2;
														}
														if (num44 == 1)
														{
															num44 = -2;
														}
														if (num47 == 1)
														{
															num47 = -2;
														}
														if (num49 == 1)
														{
															num49 = -2;
														}
													}
													if (num43 == 60)
													{
														num43 = num;
													}
													if (num48 == 60)
													{
														num48 = num;
													}
													if (num45 == 60)
													{
														num45 = num;
													}
													if (num46 == 60)
													{
														num46 = num;
													}
													if (num42 == 60)
													{
														num42 = num;
													}
													if (num44 == 60)
													{
														num44 = num;
													}
													if (num47 == 60)
													{
														num47 = num;
													}
													if (num49 == 60)
													{
														num49 = num;
													}
													if (num43 == 70)
													{
														num43 = num;
													}
													if (num48 == 70)
													{
														num48 = num;
													}
													if (num45 == 70)
													{
														num45 = num;
													}
													if (num46 == 70)
													{
														num46 = num;
													}
													if (num42 == 70)
													{
														num42 = num;
													}
													if (num44 == 70)
													{
														num44 = num;
													}
													if (num47 == 70)
													{
														num47 = num;
													}
													if (num49 == 70)
													{
														num49 = num;
													}
													if (num43 == 211 || num43 == 226 || num43 == 225)
													{
														TileFrame(i, j - 1, false, false);
														if (mergeDown)
														{
															num43 = num;
														}
													}
													if (num48 == 211 || num48 == 226 || num48 == 225)
													{
														TileFrame(i, j + 1, false, false);
														if (mergeUp)
														{
															num48 = num;
														}
													}
													if (num45 == 211 || num45 == 226 || num45 == 225)
													{
														TileFrame(i - 1, j, false, false);
														if (mergeRight)
														{
															num45 = num;
														}
													}
													if (num46 == 211 || num46 == 226 || num46 == 225)
													{
														TileFrame(i + 1, j, false, false);
														if (mergeLeft)
														{
															num46 = num;
														}
													}
													if (num42 == 211 || num42 == 225 || num42 == 226)
													{
														num42 = num;
													}
													if (num44 == 211 || num44 == 225 || num44 == 226)
													{
														num44 = num;
													}
													if (num47 == 211 || num47 == 225 || num47 == 226)
													{
														num47 = num;
													}
													if (num49 == 211 || num49 == 225 || num49 == 226)
													{
														num49 = num;
													}
													if (j < World.rockLayer)
													{
														if (num43 == 0)
														{
															TileFrame(i, j - 1, false, false);
															if (mergeDown)
															{
																num43 = num;
															}
														}
														if (num48 == 0)
														{
															TileFrame(i, j + 1, false, false);
															if (mergeUp)
															{
																num48 = num;
															}
														}
														if (num45 == 0)
														{
															TileFrame(i - 1, j, false, false);
															if (mergeRight)
															{
																num45 = num;
															}
														}
														if (num46 == 0)
														{
															TileFrame(i + 1, j, false, false);
															if (mergeLeft)
															{
																num46 = num;
															}
														}
														if (num42 == 0)
														{
															num42 = num;
														}
														if (num44 == 0)
														{
															num44 = num;
														}
														if (num47 == 0)
														{
															num47 = num;
														}
														if (num49 == 0)
														{
															num49 = num;
														}
													}
													else
													{
														if (num43 == 0)
														{
															num43 = num;
														}
														if (num45 == 0)
														{
															num45 = num;
														}
														if (num46 == 0)
														{
															num46 = num;
														}
														if (num48 == 0)
														{
															num48 = num;
														}
													}
												}
												else
												{
													if (num == 57)
													{
														if (num43 == 1)
														{
															num43 = -2;
														}
														if (num48 == 1)
														{
															num48 = -2;
														}
														if (num45 == 1)
														{
															num45 = -2;
														}
														if (num46 == 1)
														{
															num46 = -2;
														}
														if (num42 == 1)
														{
															num42 = -2;
														}
														if (num44 == 1)
														{
															num44 = -2;
														}
														if (num47 == 1)
														{
															num47 = -2;
														}
														if (num49 == 1)
														{
															num49 = -2;
														}
														if (num43 == 58 || num43 == 76 || num43 == 75)
														{
															TileFrame(i, j - 1, false, false);
															if (mergeDown)
															{
																num43 = num;
															}
														}
														if (num48 == 58 || num48 == 76 || num48 == 75)
														{
															TileFrame(i, j + 1, false, false);
															if (mergeUp)
															{
																num48 = num;
															}
														}
														if (num45 == 58 || num45 == 76 || num45 == 75)
														{
															TileFrame(i - 1, j, false, false);
															if (mergeRight)
															{
																num45 = num;
															}
														}
														if (num46 == 58 || num46 == 76 || num46 == 75)
														{
															TileFrame(i + 1, j, false, false);
															if (mergeLeft)
															{
																num46 = num;
															}
														}
														if (num42 == 58 || num42 == 76 || num42 == 75)
														{
															num42 = num;
														}
														if (num44 == 58 || num44 == 76 || num44 == 75)
														{
															num44 = num;
														}
														if (num47 == 58 || num47 == 76 || num47 == 75)
														{
															num47 = num;
														}
														if (num49 == 58 || num49 == 76 || num49 == 75)
														{
															num49 = num;
														}
													}
													else
													{
														if (num == 189)
														{
															if (num43 == 196)
															{
																TileFrame(i, j - 1, false, false);
																if (mergeDown)
																{
																	num43 = num;
																}
															}
															if (num48 == 196)
															{
																TileFrame(i, j + 1, false, false);
																if (mergeUp)
																{
																	num48 = num;
																}
															}
															if (num45 == 196)
															{
																TileFrame(i - 1, j, false, false);
																if (mergeRight)
																{
																	num45 = num;
																}
															}
															if (num46 == 196)
															{
																TileFrame(i + 1, j, false, false);
																if (mergeLeft)
																{
																	num46 = num;
																}
															}
															if (num42 == 196)
															{
																num42 = num;
															}
															if (num44 == 196)
															{
																num44 = num;
															}
															if (num47 == 196)
															{
																num47 = num;
															}
															if (num49 == 196)
															{
																num49 = num;
															}
														}
														else
														{
															if (num == 196)
															{
																if (num43 == 189)
																{
																	num43 = -2;
																}
																if (num48 == 189)
																{
																	num48 = -2;
																}
																if (num45 == 189)
																{
																	num45 = -2;
																}
																if (num46 == 189)
																{
																	num46 = -2;
																}
																if (num42 == 189)
																{
																	num42 = -2;
																}
																if (num44 == 189)
																{
																	num44 = -2;
																}
																if (num47 == 189)
																{
																	num47 = -2;
																}
																if (num49 == 189)
																{
																	num49 = -2;
																}
															}
															else
															{
																if (num == 147)
																{
																	if (num43 == 0)
																	{
																		num43 = -2;
																	}
																	if (num48 == 0)
																	{
																		num48 = -2;
																	}
																	if (num45 == 0)
																	{
																		num45 = -2;
																	}
																	if (num46 == 0)
																	{
																		num46 = -2;
																	}
																	if (num42 == 0)
																	{
																		num42 = -2;
																	}
																	if (num44 == 0)
																	{
																		num44 = -2;
																	}
																	if (num47 == 0)
																	{
																		num47 = -2;
																	}
																	if (num49 == 0)
																	{
																		num49 = -2;
																	}
																	if (num43 == 161 || num43 == 163 || num43 == 164 || num43 == 200 || num43 == 224)
																	{
																		TileFrame(i, j - 1, false, false);
																		if (mergeDown)
																		{
																			num43 = num;
																		}
																	}
																	if (num48 == 161 || num48 == 163 || num48 == 164 || num48 == 200 || num48 == 224)
																	{
																		TileFrame(i, j + 1, false, false);
																		if (mergeUp)
																		{
																			num48 = num;
																		}
																	}
																	if (num45 == 161 || num45 == 163 || num45 == 164 || num45 == 200 || num45 == 224)
																	{
																		TileFrame(i - 1, j, false, false);
																		if (mergeRight)
																		{
																			num45 = num;
																		}
																	}
																	if (num46 == 161 || num46 == 163 || num46 == 164 || num46 == 200 || num46 == 224)
																	{
																		TileFrame(i + 1, j, false, false);
																		if (mergeLeft)
																		{
																			num46 = num;
																		}
																	}
																	if (num42 == 161 || num42 == 163 || num42 == 164 || num42 == 200 || num42 == 224)
																	{
																		num42 = num;
																	}
																	if (num44 == 161 || num44 == 163 || num44 == 164 || num44 == 200 || num44 == 224)
																	{
																		num44 = num;
																	}
																	if (num47 == 161 || num47 == 163 || num47 == 164 || num47 == 200 || num47 == 224)
																	{
																		num47 = num;
																	}
																	if (num49 == 161 || num49 == 163 || num49 == 164 || num49 == 200 || num49 == 224)
																	{
																		num49 = num;
																	}
																}
																else
																{
																	if (num == 161 || num == 163 || num == 164 || num == 200 || num == 224)
																	{
																		if (num43 == 147)
																		{
																			num43 = -2;
																		}
																		if (num48 == 147)
																		{
																			num48 = -2;
																		}
																		if (num45 == 147)
																		{
																			num45 = -2;
																		}
																		if (num46 == 147)
																		{
																			num46 = -2;
																		}
																		if (num42 == 147)
																		{
																			num42 = -2;
																		}
																		if (num44 == 147)
																		{
																			num44 = -2;
																		}
																		if (num47 == 147)
																		{
																			num47 = -2;
																		}
																		if (num49 == 147)
																		{
																			num49 = -2;
																		}
																	}
																	else
																	{
																		if (num == 32)
																		{
																			if (num48 == 23)
																			{
																				num48 = num;
																			}
																		}
																		else
																		{
																			if (num == 69)
																			{
																				if (num48 == 60)
																				{
																					num48 = num;
																				}
																			}
																			else
																			{
																				if (num == 51)
																				{
																					if (num43 > -1 && !TF.noAttach[num43])
																					{
																						num43 = num;
																					}
																					if (num48 > -1 && !TF.noAttach[num48])
																					{
																						num48 = num;
																					}
																					if (num45 > -1 && !TF.noAttach[num45])
																					{
																						num45 = num;
																					}
																					if (num46 > -1 && !TF.noAttach[num46])
																					{
																						num46 = num;
																					}
																					if (num42 > -1 && !TF.noAttach[num42])
																					{
																						num42 = num;
																					}
																					if (num44 > -1 && !TF.noAttach[num44])
																					{
																						num44 = num;
																					}
																					if (num47 > -1 && !TF.noAttach[num47])
																					{
																						num47 = num;
																					}
																					if (num49 > -1 && !TF.noAttach[num49])
																					{
																						num49 = num;
																					}
																				}
																				else
																				{
																					if (num == 192)
																					{
																						if (num43 == 191)
																						{
																							TileFrame(i, j - 1, false, false);
																							if (mergeDown)
																							{
																								num43 = num;
																							}
																						}
																						if (num48 == 191)
																						{
																							TileFrame(i, j + 1, false, false);
																							if (mergeUp)
																							{
																								num48 = num;
																							}
																						}
																						if (num45 == 191)
																						{
																							TileFrame(i - 1, j, false, false);
																							if (mergeRight)
																							{
																								num45 = num;
																							}
																						}
																						if (num46 == 191)
																						{
																							TileFrame(i + 1, j, false, false);
																							if (mergeLeft)
																							{
																								num46 = num;
																							}
																						}
																						if (num42 == 191)
																						{
																							num42 = num;
																						}
																						if (num44 == 191)
																						{
																							num44 = num;
																						}
																						if (num47 == 191)
																						{
																							num47 = num;
																						}
																						if (num49 == 191)
																						{
																							num49 = num;
																						}
																					}
																					else
																					{
																						if (num == 191)
																						{
																							if (num43 == 192)
																							{
																								num43 = -2;
																							}
																							if (num48 == 192)
																							{
																								num48 = -2;
																							}
																							if (num45 == 192)
																							{
																								num45 = -2;
																							}
																							if (num46 == 192)
																							{
																								num46 = -2;
																							}
																							if (num42 == 192)
																							{
																								num42 = -2;
																							}
																							if (num44 == 192)
																							{
																								num44 = -2;
																							}
																							if (num47 == 192)
																							{
																								num47 = -2;
																							}
																							if (num49 == 192)
																							{
																								num49 = -2;
																							}
																							if (num43 == 0)
																							{
																								num43 = num;
																							}
																							if (num48 == 0)
																							{
																								num48 = num;
																							}
																							if (num45 == 0)
																							{
																								num45 = num;
																							}
																							if (num46 == 0)
																							{
																								num46 = num;
																							}
																							if (num42 == 0)
																							{
																								num42 = num;
																							}
																							if (num44 == 0)
																							{
																								num44 = num;
																							}
																							if (num47 == 0)
																							{
																								num47 = num;
																							}
																							if (num49 == 0)
																							{
																								num49 = num;
																							}
																						}
																						else
																						{
																							if (num == 60)
																							{
																								if (num43 == 211)
																								{
																									num43 = 59;
																								}
																								if (num48 == 211)
																								{
																									num48 = 59;
																								}
																								if (num45 == 211)
																								{
																									num45 = 59;
																								}
																								if (num46 == 211)
																								{
																									num46 = 59;
																								}
																							}
																						}
																					}
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
							}
							if (TF.stone[num] || num == 1)
							{
								if (num43 > -1 && TF.moss[num43])
								{
									num43 = num;
								}
								if (num48 > -1 && TF.moss[num48])
								{
									num48 = num;
								}
								if (num45 > -1 && TF.moss[num45])
								{
									num45 = num;
								}
								if (num46 > -1 && TF.moss[num46])
								{
									num46 = num;
								}
								if (num42 > -1 && TF.moss[num42])
								{
									num42 = num;
								}
								if (num44 > -1 && TF.moss[num44])
								{
									num44 = num;
								}
								if (num47 > -1 && TF.moss[num47])
								{
									num47 = num;
								}
								if (num49 > -1 && TF.moss[num49])
								{
									num49 = num;
								}
							}
							let flag4 = false;
							if (num43 == -2 && G_color(i, j) != G_color(i, j - 1))
							{
								num43 = num;
								mergeUp = true;
							}
							if (num48 == -2 && G_color(i, j) != G_color(i, j + 1))
							{
								num48 = num;
								mergeDown = true;
							}
							if (num45 == -2 && G_color(i, j) != G_color(i - 1, j))
							{
								num45 = num;
								mergeLeft = true;
							}
							if (num46 == -2 && G_color(i, j) != G_color(i + 1, j))
							{
								num46 = num;
								mergeRight = true;
							}
							if (num == 2 || num == 23 || num == 60 || num == 70 || num == 109 || num == 199 || TF.moss[num])
							{
								flag4 = true;
								if (num43 > -1 && !TF.solid[num43] && num43 != num)
								{
									num43 = -1;
								}
								if (num48 > -1 && !TF.solid[num48] && num48 != num)
								{
									num48 = -1;
								}
								if (num45 > -1 && !TF.solid[num45] && num45 != num)
								{
									num45 = -1;
								}
								if (num46 > -1 && !TF.solid[num46] && num46 != num)
								{
									num46 = -1;
								}
								if (num42 > -1 && !TF.solid[num42] && num42 != num)
								{
									num42 = -1;
								}
								if (num44 > -1 && !TF.solid[num44] && num44 != num)
								{
									num44 = -1;
								}
								if (num47 > -1 && !TF.solid[num47] && num47 != num)
								{
									num47 = -1;
								}
								if (num49 > -1 && !TF.solid[num49] && num49 != num)
								{
									num49 = -1;
								}
								let num51 = 0;
								if (num == 60 || num == 70)
								{
									num51 = 59;
								}
								else
								{
									if (TF.moss[num])
									{
										num51 = 1;
									}
									else
									{
										if (num == 2)
										{
											if (num43 == 23)
											{
												num43 = num51;
											}
											if (num48 == 23)
											{
												num48 = num51;
											}
											if (num45 == 23)
											{
												num45 = num51;
											}
											if (num46 == 23)
											{
												num46 = num51;
											}
											if (num42 == 23)
											{
												num42 = num51;
											}
											if (num44 == 23)
											{
												num44 = num51;
											}
											if (num47 == 23)
											{
												num47 = num51;
											}
											if (num49 == 23)
											{
												num49 = num51;
											}
										}
										else
										{
											if (num == 23)
											{
												if (num43 == 2)
												{
													num43 = num51;
												}
												if (num48 == 2)
												{
													num48 = num51;
												}
												if (num45 == 2)
												{
													num45 = num51;
												}
												if (num46 == 2)
												{
													num46 = num51;
												}
												if (num42 == 2)
												{
													num42 = num51;
												}
												if (num44 == 2)
												{
													num44 = num51;
												}
												if (num47 == 2)
												{
													num47 = num51;
												}
												if (num49 == 2)
												{
													num49 = num51;
												}
											}
										}
									}
								}
								if (num43 != num && num43 != num51 && (num48 == num || num48 == num51))
								{
									if (num45 == num51 && num46 == num)
									{
										if (num50 == 0)
										{
											rectangle.X = 0;
											rectangle.Y = 198;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 18;
												rectangle.Y = 198;
											}
											else
											{
												rectangle.X = 36;
												rectangle.Y = 198;
											}
										}
									}
									else
									{
										if (num45 == num && num46 == num51)
										{
											if (num50 == 0)
											{
												rectangle.X = 54;
												rectangle.Y = 198;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 72;
													rectangle.Y = 198;
												}
												else
												{
													rectangle.X = 90;
													rectangle.Y = 198;
												}
											}
										}
									}
								}
								else
								{
									if (num48 != num && num48 != num51 && (num43 == num || num43 == num51))
									{
										if (num45 == num51 && num46 == num)
										{
											if (num50 == 0)
											{
												rectangle.X = 0;
												rectangle.Y = 216;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 18;
													rectangle.Y = 216;
												}
												else
												{
													rectangle.X = 36;
													rectangle.Y = 216;
												}
											}
										}
										else
										{
											if (num45 == num && num46 == num51)
											{
												if (num50 == 0)
												{
													rectangle.X = 54;
													rectangle.Y = 216;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 72;
														rectangle.Y = 216;
													}
													else
													{
														rectangle.X = 90;
														rectangle.Y = 216;
													}
												}
											}
										}
									}
									else
									{
										if (num45 != num && num45 != num51 && (num46 == num || num46 == num51))
										{
											if (num43 == num51 && num48 == num)
											{
												if (num50 == 0)
												{
													rectangle.X = 72;
													rectangle.Y = 144;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 72;
														rectangle.Y = 162;
													}
													else
													{
														rectangle.X = 72;
														rectangle.Y = 180;
													}
												}
											}
											else
											{
												if (num48 == num && num46 == num43)
												{
													if (num50 == 0)
													{
														rectangle.X = 72;
														rectangle.Y = 90;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 72;
															rectangle.Y = 108;
														}
														else
														{
															rectangle.X = 72;
															rectangle.Y = 126;
														}
													}
												}
											}
										}
										else
										{
											if (num46 != num && num46 != num51 && (num45 == num || num45 == num51))
											{
												if (num43 == num51 && num48 == num)
												{
													if (num50 == 0)
													{
														rectangle.X = 90;
														rectangle.Y = 144;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 90;
															rectangle.Y = 162;
														}
														else
														{
															rectangle.X = 90;
															rectangle.Y = 180;
														}
													}
												}
												else
												{
													if (num48 == num && num46 == num43)
													{
														if (num50 == 0)
														{
															rectangle.X = 90;
															rectangle.Y = 90;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 90;
																rectangle.Y = 108;
															}
															else
															{
																rectangle.X = 90;
																rectangle.Y = 126;
															}
														}
													}
												}
											}
											else
											{
												if (num43 == num && num48 == num && num45 == num && num46 == num)
												{
													if (num42 != num && num44 != num && num47 != num && num49 != num)
													{
														if (num49 == num51)
														{
															if (num50 == 0)
															{
																rectangle.X = 108;
																rectangle.Y = 324;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 126;
																	rectangle.Y = 324;
																}
																else
																{
																	rectangle.X = 144;
																	rectangle.Y = 324;
																}
															}
														}
														else
														{
															if (num44 == num51)
															{
																if (num50 == 0)
																{
																	rectangle.X = 108;
																	rectangle.Y = 342;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 126;
																		rectangle.Y = 342;
																	}
																	else
																	{
																		rectangle.X = 144;
																		rectangle.Y = 342;
																	}
																}
															}
															else
															{
																if (num47 == num51)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 108;
																		rectangle.Y = 360;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 126;
																			rectangle.Y = 360;
																		}
																		else
																		{
																			rectangle.X = 144;
																			rectangle.Y = 360;
																		}
																	}
																}
																else
																{
																	if (num42 == num51)
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 108;
																			rectangle.Y = 378;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 126;
																				rectangle.Y = 378;
																			}
																			else
																			{
																				rectangle.X = 144;
																				rectangle.Y = 378;
																			}
																		}
																	}
																	else
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 144;
																			rectangle.Y = 234;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 198;
																				rectangle.Y = 234;
																			}
																			else
																			{
																				rectangle.X = 252;
																				rectangle.Y = 234;
																			}
																		}
																	}
																}
															}
														}
													}
													else
													{
														if (num42 != num && num49 != num)
														{
															if (num50 == 0)
															{
																rectangle.X = 36;
																rectangle.Y = 306;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 54;
																	rectangle.Y = 306;
																}
																else
																{
																	rectangle.X = 72;
																	rectangle.Y = 306;
																}
															}
														}
														else
														{
															if (num44 != num && num47 != num)
															{
																if (num50 == 0)
																{
																	rectangle.X = 90;
																	rectangle.Y = 306;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 108;
																		rectangle.Y = 306;
																	}
																	else
																	{
																		rectangle.X = 126;
																		rectangle.Y = 306;
																	}
																}
															}
															else
															{
																if (num42 != num && num44 == num && num47 == num && num49 == num)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 54;
																		rectangle.Y = 108;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 54;
																			rectangle.Y = 144;
																		}
																		else
																		{
																			rectangle.X = 54;
																			rectangle.Y = 180;
																		}
																	}
																}
																else
																{
																	if (num42 == num && num44 != num && num47 == num && num49 == num)
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 36;
																			rectangle.Y = 108;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 36;
																				rectangle.Y = 144;
																			}
																			else
																			{
																				rectangle.X = 36;
																				rectangle.Y = 180;
																			}
																		}
																	}
																	else
																	{
																		if (num42 == num && num44 == num && num47 != num && num49 == num)
																		{
																			if (num50 == 0)
																			{
																				rectangle.X = 54;
																				rectangle.Y = 90;
																			}
																			else
																			{
																				if (num50 == 1)
																				{
																					rectangle.X = 54;
																					rectangle.Y = 126;
																				}
																				else
																				{
																					rectangle.X = 54;
																					rectangle.Y = 162;
																				}
																			}
																		}
																		else
																		{
																			if (num42 == num && num44 == num && num47 == num && num49 != num)
																			{
																				if (num50 == 0)
																				{
																					rectangle.X = 36;
																					rectangle.Y = 90;
																				}
																				else
																				{
																					if (num50 == 1)
																					{
																						rectangle.X = 36;
																						rectangle.Y = 126;
																					}
																					else
																					{
																						rectangle.X = 36;
																						rectangle.Y = 162;
																					}
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
												else
												{
													if (num43 == num && num48 == num51 && num45 == num && num46 == num && num42 == -1 && num44 == -1)
													{
														if (num50 == 0)
														{
															rectangle.X = 108;
															rectangle.Y = 18;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 126;
																rectangle.Y = 18;
															}
															else
															{
																rectangle.X = 144;
																rectangle.Y = 18;
															}
														}
													}
													else
													{
														if (num43 == num51 && num48 == num && num45 == num && num46 == num && num47 == -1 && num49 == -1)
														{
															if (num50 == 0)
															{
																rectangle.X = 108;
																rectangle.Y = 36;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 126;
																	rectangle.Y = 36;
																}
																else
																{
																	rectangle.X = 144;
																	rectangle.Y = 36;
																}
															}
														}
														else
														{
															if (num43 == num && num48 == num && num45 == num51 && num46 == num && num44 == -1 && num49 == -1)
															{
																if (num50 == 0)
																{
																	rectangle.X = 198;
																	rectangle.Y = 0;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 198;
																		rectangle.Y = 18;
																	}
																	else
																	{
																		rectangle.X = 198;
																		rectangle.Y = 36;
																	}
																}
															}
															else
															{
																if (num43 == num && num48 == num && num45 == num && num46 == num51 && num42 == -1 && num47 == -1)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 180;
																		rectangle.Y = 0;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 180;
																			rectangle.Y = 18;
																		}
																		else
																		{
																			rectangle.X = 180;
																			rectangle.Y = 36;
																		}
																	}
																}
																else
																{
																	if (num43 == num && num48 == num51 && num45 == num && num46 == num)
																	{
																		if (num44 != -1)
																		{
																			if (num50 == 0)
																			{
																				rectangle.X = 54;
																				rectangle.Y = 108;
																			}
																			else
																			{
																				if (num50 == 1)
																				{
																					rectangle.X = 54;
																					rectangle.Y = 144;
																				}
																				else
																				{
																					rectangle.X = 54;
																					rectangle.Y = 180;
																				}
																			}
																		}
																		else
																		{
																			if (num42 != -1)
																			{
																				if (num50 == 0)
																				{
																					rectangle.X = 36;
																					rectangle.Y = 108;
																				}
																				else
																				{
																					if (num50 == 1)
																					{
																						rectangle.X = 36;
																						rectangle.Y = 144;
																					}
																					else
																					{
																						rectangle.X = 36;
																						rectangle.Y = 180;
																					}
																				}
																			}
																		}
																	}
																	else
																	{
																		if (num43 == num51 && num48 == num && num45 == num && num46 == num)
																		{
																			if (num49 != -1)
																			{
																				if (num50 == 0)
																				{
																					rectangle.X = 54;
																					rectangle.Y = 90;
																				}
																				else
																				{
																					if (num50 == 1)
																					{
																						rectangle.X = 54;
																						rectangle.Y = 126;
																					}
																					else
																					{
																						rectangle.X = 54;
																						rectangle.Y = 162;
																					}
																				}
																			}
																			else
																			{
																				if (num47 != -1)
																				{
																					if (num50 == 0)
																					{
																						rectangle.X = 36;
																						rectangle.Y = 90;
																					}
																					else
																					{
																						if (num50 == 1)
																						{
																							rectangle.X = 36;
																							rectangle.Y = 126;
																						}
																						else
																						{
																							rectangle.X = 36;
																							rectangle.Y = 162;
																						}
																					}
																				}
																			}
																		}
																		else
																		{
																			if (num43 == num && num48 == num && num45 == num && num46 == num51)
																			{
																				if (num42 != -1)
																				{
																					if (num50 == 0)
																					{
																						rectangle.X = 54;
																						rectangle.Y = 90;
																					}
																					else
																					{
																						if (num50 == 1)
																						{
																							rectangle.X = 54;
																							rectangle.Y = 126;
																						}
																						else
																						{
																							rectangle.X = 54;
																							rectangle.Y = 162;
																						}
																					}
																				}
																				else
																				{
																					if (num47 != -1)
																					{
																						if (num50 == 0)
																						{
																							rectangle.X = 54;
																							rectangle.Y = 108;
																						}
																						else
																						{
																							if (num50 == 1)
																							{
																								rectangle.X = 54;
																								rectangle.Y = 144;
																							}
																							else
																							{
																								rectangle.X = 54;
																								rectangle.Y = 180;
																							}
																						}
																					}
																				}
																			}
																			else
																			{
																				if (num43 == num && num48 == num && num45 == num51 && num46 == num)
																				{
																					if (num44 != -1)
																					{
																						if (num50 == 0)
																						{
																							rectangle.X = 36;
																							rectangle.Y = 90;
																						}
																						else
																						{
																							if (num50 == 1)
																							{
																								rectangle.X = 36;
																								rectangle.Y = 126;
																							}
																							else
																							{
																								rectangle.X = 36;
																								rectangle.Y = 162;
																							}
																						}
																					}
																					else
																					{
																						if (num49 != -1)
																						{
																							if (num50 == 0)
																							{
																								rectangle.X = 36;
																								rectangle.Y = 108;
																							}
																							else
																							{
																								if (num50 == 1)
																								{
																									rectangle.X = 36;
																									rectangle.Y = 144;
																								}
																								else
																								{
																									rectangle.X = 36;
																									rectangle.Y = 180;
																								}
																							}
																						}
																					}
																				}
																				else
																				{
																					if ((num43 == num51 && num48 == num && num45 == num && num46 == num) || (num43 == num && num48 == num51 && num45 == num && num46 == num) || (num43 == num && num48 == num && num45 == num51 && num46 == num) || (num43 == num && num48 == num && num45 == num && num46 == num51))
																					{
																						if (num50 == 0)
																						{
																							rectangle.X = 18;
																							rectangle.Y = 18;
																						}
																						else
																						{
																							if (num50 == 1)
																							{
																								rectangle.X = 36;
																								rectangle.Y = 18;
																							}
																							else
																							{
																								rectangle.X = 54;
																								rectangle.Y = 18;
																							}
																						}
																					}
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
								if ((num43 == num || num43 == num51) && (num48 == num || num48 == num51) && (num45 == num || num45 == num51) && (num46 == num || num46 == num51))
								{
									if (num42 != num && num42 != num51 && (num44 == num || num44 == num51) && (num47 == num || num47 == num51) && (num49 == num || num49 == num51))
									{
										if (num50 == 0)
										{
											rectangle.X = 54;
											rectangle.Y = 108;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 54;
												rectangle.Y = 144;
											}
											else
											{
												rectangle.X = 54;
												rectangle.Y = 180;
											}
										}
									}
									else
									{
										if (num44 != num && num44 != num51 && (num42 == num || num42 == num51) && (num47 == num || num47 == num51) && (num49 == num || num49 == num51))
										{
											if (num50 == 0)
											{
												rectangle.X = 36;
												rectangle.Y = 108;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 36;
													rectangle.Y = 144;
												}
												else
												{
													rectangle.X = 36;
													rectangle.Y = 180;
												}
											}
										}
										else
										{
											if (num47 != num && num47 != num51 && (num42 == num || num42 == num51) && (num44 == num || num44 == num51) && (num49 == num || num49 == num51))
											{
												if (num50 == 0)
												{
													rectangle.X = 54;
													rectangle.Y = 90;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 54;
														rectangle.Y = 126;
													}
													else
													{
														rectangle.X = 54;
														rectangle.Y = 162;
													}
												}
											}
											else
											{
												if (num49 != num && num49 != num51 && (num42 == num || num42 == num51) && (num47 == num || num47 == num51) && (num44 == num || num44 == num51))
												{
													if (num50 == 0)
													{
														rectangle.X = 36;
														rectangle.Y = 90;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 36;
															rectangle.Y = 126;
														}
														else
														{
															rectangle.X = 36;
															rectangle.Y = 162;
														}
													}
												}
											}
										}
									}
								}
								if (num43 != num51 && num43 != num && num48 == num && num45 != num51 && num45 != num && num46 == num && num49 != num51 && num49 != num)
								{
									if (num50 == 0)
									{
										rectangle.X = 90;
										rectangle.Y = 270;
									}
									else
									{
										if (num50 == 1)
										{
											rectangle.X = 108;
											rectangle.Y = 270;
										}
										else
										{
											rectangle.X = 126;
											rectangle.Y = 270;
										}
									}
								}
								else
								{
									if (num43 != num51 && num43 != num && num48 == num && num45 == num && num46 != num51 && num46 != num && num47 != num51 && num47 != num)
									{
										if (num50 == 0)
										{
											rectangle.X = 144;
											rectangle.Y = 270;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 162;
												rectangle.Y = 270;
											}
											else
											{
												rectangle.X = 180;
												rectangle.Y = 270;
											}
										}
									}
									else
									{
										if (num48 != num51 && num48 != num && num43 == num && num45 != num51 && num45 != num && num46 == num && num44 != num51 && num44 != num)
										{
											if (num50 == 0)
											{
												rectangle.X = 90;
												rectangle.Y = 288;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 108;
													rectangle.Y = 288;
												}
												else
												{
													rectangle.X = 126;
													rectangle.Y = 288;
												}
											}
										}
										else
										{
											if (num48 != num51 && num48 != num && num43 == num && num45 == num && num46 != num51 && num46 != num && num42 != num51 && num42 != num)
											{
												if (num50 == 0)
												{
													rectangle.X = 144;
													rectangle.Y = 288;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 162;
														rectangle.Y = 288;
													}
													else
													{
														rectangle.X = 180;
														rectangle.Y = 288;
													}
												}
											}
											else
											{
												if (num43 != num && num43 != num51 && num48 == num && num45 == num && num46 == num && num47 != num && num47 != num51 && num49 != num && num49 != num51)
												{
													if (num50 == 0)
													{
														rectangle.X = 144;
														rectangle.Y = 216;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 198;
															rectangle.Y = 216;
														}
														else
														{
															rectangle.X = 252;
															rectangle.Y = 216;
														}
													}
												}
												else
												{
													if (num48 != num && num48 != num51 && num43 == num && num45 == num && num46 == num && num42 != num && num42 != num51 && num44 != num && num44 != num51)
													{
														if (num50 == 0)
														{
															rectangle.X = 144;
															rectangle.Y = 252;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 198;
																rectangle.Y = 252;
															}
															else
															{
																rectangle.X = 252;
																rectangle.Y = 252;
															}
														}
													}
													else
													{
														if (num45 != num && num45 != num51 && num48 == num && num43 == num && num46 == num && num44 != num && num44 != num51 && num49 != num && num49 != num51)
														{
															if (num50 == 0)
															{
																rectangle.X = 126;
																rectangle.Y = 234;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 180;
																	rectangle.Y = 234;
																}
																else
																{
																	rectangle.X = 234;
																	rectangle.Y = 234;
																}
															}
														}
														else
														{
															if (num46 != num && num46 != num51 && num48 == num && num43 == num && num45 == num && num42 != num && num42 != num51 && num47 != num && num47 != num51)
															{
																if (num50 == 0)
																{
																	rectangle.X = 162;
																	rectangle.Y = 234;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 216;
																		rectangle.Y = 234;
																	}
																	else
																	{
																		rectangle.X = 270;
																		rectangle.Y = 234;
																	}
																}
															}
															else
															{
																if (num43 != num51 && num43 != num && (num48 == num51 || num48 == num) && num45 == num51 && num46 == num51)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 36;
																		rectangle.Y = 270;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 54;
																			rectangle.Y = 270;
																		}
																		else
																		{
																			rectangle.X = 72;
																			rectangle.Y = 270;
																		}
																	}
																}
																else
																{
																	if (num48 != num51 && num48 != num && (num43 == num51 || num43 == num) && num45 == num51 && num46 == num51)
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 36;
																			rectangle.Y = 288;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 54;
																				rectangle.Y = 288;
																			}
																			else
																			{
																				rectangle.X = 72;
																				rectangle.Y = 288;
																			}
																		}
																	}
																	else
																	{
																		if (num45 != num51 && num45 != num && (num46 == num51 || num46 == num) && num43 == num51 && num48 == num51)
																		{
																			if (num50 == 0)
																			{
																				rectangle.X = 0;
																				rectangle.Y = 270;
																			}
																			else
																			{
																				if (num50 == 1)
																				{
																					rectangle.X = 0;
																					rectangle.Y = 288;
																				}
																				else
																				{
																					rectangle.X = 0;
																					rectangle.Y = 306;
																				}
																			}
																		}
																		else
																		{
																			if (num46 != num51 && num46 != num && (num45 == num51 || num45 == num) && num43 == num51 && num48 == num51)
																			{
																				if (num50 == 0)
																				{
																					rectangle.X = 18;
																					rectangle.Y = 270;
																				}
																				else
																				{
																					if (num50 == 1)
																					{
																						rectangle.X = 18;
																						rectangle.Y = 288;
																					}
																					else
																					{
																						rectangle.X = 18;
																						rectangle.Y = 306;
																					}
																				}
																			}
																			else
																			{
																				if (num43 == num && num48 == num51 && num45 == num51 && num46 == num51)
																				{
																					if (num50 == 0)
																					{
																						rectangle.X = 198;
																						rectangle.Y = 288;
																					}
																					else
																					{
																						if (num50 == 1)
																						{
																							rectangle.X = 216;
																							rectangle.Y = 288;
																						}
																						else
																						{
																							rectangle.X = 234;
																							rectangle.Y = 288;
																						}
																					}
																				}
																				else
																				{
																					if (num43 == num51 && num48 == num && num45 == num51 && num46 == num51)
																					{
																						if (num50 == 0)
																						{
																							rectangle.X = 198;
																							rectangle.Y = 270;
																						}
																						else
																						{
																							if (num50 == 1)
																							{
																								rectangle.X = 216;
																								rectangle.Y = 270;
																							}
																							else
																							{
																								rectangle.X = 234;
																								rectangle.Y = 270;
																							}
																						}
																					}
																					else
																					{
																						if (num43 == num51 && num48 == num51 && num45 == num && num46 == num51)
																						{
																							if (num50 == 0)
																							{
																								rectangle.X = 198;
																								rectangle.Y = 306;
																							}
																							else
																							{
																								if (num50 == 1)
																								{
																									rectangle.X = 216;
																									rectangle.Y = 306;
																								}
																								else
																								{
																									rectangle.X = 234;
																									rectangle.Y = 306;
																								}
																							}
																						}
																						else
																						{
																							if (num43 == num51 && num48 == num51 && num45 == num51 && num46 == num)
																							{
																								if (num50 == 0)
																								{
																									rectangle.X = 144;
																									rectangle.Y = 306;
																								}
																								else
																								{
																									if (num50 == 1)
																									{
																										rectangle.X = 162;
																										rectangle.Y = 306;
																									}
																									else
																									{
																										rectangle.X = 180;
																										rectangle.Y = 306;
																									}
																								}
																							}
																						}
																					}
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
								if (num43 != num && num43 != num51 && num48 == num && num45 == num && num46 == num)
								{
									if ((num47 == num51 || num47 == num) && num49 != num51 && num49 != num)
									{
										if (num50 == 0)
										{
											rectangle.X = 0;
											rectangle.Y = 324;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 18;
												rectangle.Y = 324;
											}
											else
											{
												rectangle.X = 36;
												rectangle.Y = 324;
											}
										}
									}
									else
									{
										if ((num49 == num51 || num49 == num) && num47 != num51 && num47 != num)
										{
											if (num50 == 0)
											{
												rectangle.X = 54;
												rectangle.Y = 324;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 72;
													rectangle.Y = 324;
												}
												else
												{
													rectangle.X = 90;
													rectangle.Y = 324;
												}
											}
										}
									}
								}
								else
								{
									if (num48 != num && num48 != num51 && num43 == num && num45 == num && num46 == num)
									{
										if ((num42 == num51 || num42 == num) && num44 != num51 && num44 != num)
										{
											if (num50 == 0)
											{
												rectangle.X = 0;
												rectangle.Y = 342;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 18;
													rectangle.Y = 342;
												}
												else
												{
													rectangle.X = 36;
													rectangle.Y = 342;
												}
											}
										}
										else
										{
											if ((num44 == num51 || num44 == num) && num42 != num51 && num42 != num)
											{
												if (num50 == 0)
												{
													rectangle.X = 54;
													rectangle.Y = 342;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 72;
														rectangle.Y = 342;
													}
													else
													{
														rectangle.X = 90;
														rectangle.Y = 342;
													}
												}
											}
										}
									}
									else
									{
										if (num45 != num && num45 != num51 && num43 == num && num48 == num && num46 == num)
										{
											if ((num44 == num51 || num44 == num) && num49 != num51 && num49 != num)
											{
												if (num50 == 0)
												{
													rectangle.X = 54;
													rectangle.Y = 360;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 72;
														rectangle.Y = 360;
													}
													else
													{
														rectangle.X = 90;
														rectangle.Y = 360;
													}
												}
											}
											else
											{
												if ((num49 == num51 || num49 == num) && num44 != num51 && num44 != num)
												{
													if (num50 == 0)
													{
														rectangle.X = 0;
														rectangle.Y = 360;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 18;
															rectangle.Y = 360;
														}
														else
														{
															rectangle.X = 36;
															rectangle.Y = 360;
														}
													}
												}
											}
										}
										else
										{
											if (num46 != num && num46 != num51 && num43 == num && num48 == num && num45 == num)
											{
												if ((num42 == num51 || num42 == num) && num47 != num51 && num47 != num)
												{
													if (num50 == 0)
													{
														rectangle.X = 0;
														rectangle.Y = 378;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 18;
															rectangle.Y = 378;
														}
														else
														{
															rectangle.X = 36;
															rectangle.Y = 378;
														}
													}
												}
												else
												{
													if ((num47 == num51 || num47 == num) && num42 != num51 && num42 != num)
													{
														if (num50 == 0)
														{
															rectangle.X = 54;
															rectangle.Y = 378;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 72;
																rectangle.Y = 378;
															}
															else
															{
																rectangle.X = 90;
																rectangle.Y = 378;
															}
														}
													}
												}
											}
										}
									}
								}
								if ((num43 == num || num43 == num51) && (num48 == num || num48 == num51) && (num45 == num || num45 == num51) && (num46 == num || num46 == num51) && num42 != -1 && num44 != -1 && num47 != -1 && num49 != -1)
								{
									if (num50 == 0)
									{
										rectangle.X = 18;
										rectangle.Y = 18;
									}
									else
									{
										if (num50 == 1)
										{
											rectangle.X = 36;
											rectangle.Y = 18;
										}
										else
										{
											rectangle.X = 54;
											rectangle.Y = 18;
										}
									}
								}
								if (num43 == num51)
								{
									num43 = -2;
								}
								if (num48 == num51)
								{
									num48 = -2;
								}
								if (num45 == num51)
								{
									num45 = -2;
								}
								if (num46 == num51)
								{
									num46 = -2;
								}
								if (num42 == num51)
								{
									num42 = -2;
								}
								if (num44 == num51)
								{
									num44 = -2;
								}
								if (num47 == num51)
								{
									num47 = -2;
								}
								if (num49 == num51)
								{
									num49 = -2;
								}
							}
							if (rectangle.X == -1 && rectangle.Y == -1 && (TF.mergeDirt[num] || num == 0 || num == 2 || num == 57 || num == 58 || num == 59 || num == 60 || num == 70 || num == 109 || num == 76 || num == 75 || num == 147 || num == 161 || num == 163 || num == 164 || num == 189 || num == 196 || num == 191 || num == 199 || num == 200 || num == 211 || num == 224 || num == 226 || num == 225))
							{
								if (!flag4)
								{
									flag4 = true;
									if (num43 > -1 && !TF.solid[num43] && num43 != num)
									{
										num43 = -1;
									}
									if (num48 > -1 && !TF.solid[num48] && num48 != num)
									{
										num48 = -1;
									}
									if (num45 > -1 && !TF.solid[num45] && num45 != num)
									{
										num45 = -1;
									}
									if (num46 > -1 && !TF.solid[num46] && num46 != num)
									{
										num46 = -1;
									}
									if (num42 > -1 && !TF.solid[num42] && num42 != num)
									{
										num42 = -1;
									}
									if (num44 > -1 && !TF.solid[num44] && num44 != num)
									{
										num44 = -1;
									}
									if (num47 > -1 && !TF.solid[num47] && num47 != num)
									{
										num47 = -1;
									}
									if (num49 > -1 && !TF.solid[num49] && num49 != num)
									{
										num49 = -1;
									}
								}
								if (num43 >= 0 && num43 != num)
								{
									num43 = -1;
								}
								if (num48 >= 0 && num48 != num)
								{
									num48 = -1;
								}
								if (num45 >= 0 && num45 != num)
								{
									num45 = -1;
								}
								if (num46 >= 0 && num46 != num)
								{
									num46 = -1;
								}
								if (num43 != -1 && num48 != -1 && num45 != -1 && num46 != -1)
								{
									if (num43 == -2 && num48 == num && num45 == num && num46 == num)
									{
										if (num50 == 0)
										{
											rectangle.X = 144;
											rectangle.Y = 108;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 162;
												rectangle.Y = 108;
											}
											else
											{
												rectangle.X = 180;
												rectangle.Y = 108;
											}
										}
										mergeUp = true;
									}
									else
									{
										if (num43 == num && num48 == -2 && num45 == num && num46 == num)
										{
											if (num50 == 0)
											{
												rectangle.X = 144;
												rectangle.Y = 90;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 162;
													rectangle.Y = 90;
												}
												else
												{
													rectangle.X = 180;
													rectangle.Y = 90;
												}
											}
											mergeDown = true;
										}
										else
										{
											if (num43 == num && num48 == num && num45 == -2 && num46 == num)
											{
												if (num50 == 0)
												{
													rectangle.X = 162;
													rectangle.Y = 126;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 162;
														rectangle.Y = 144;
													}
													else
													{
														rectangle.X = 162;
														rectangle.Y = 162;
													}
												}
												mergeLeft = true;
											}
											else
											{
												if (num43 == num && num48 == num && num45 == num && num46 == -2)
												{
													if (num50 == 0)
													{
														rectangle.X = 144;
														rectangle.Y = 126;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 144;
															rectangle.Y = 144;
														}
														else
														{
															rectangle.X = 144;
															rectangle.Y = 162;
														}
													}
													mergeRight = true;
												}
												else
												{
													if (num43 == -2 && num48 == num && num45 == -2 && num46 == num)
													{
														if (num50 == 0)
														{
															rectangle.X = 36;
															rectangle.Y = 90;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 36;
																rectangle.Y = 126;
															}
															else
															{
																rectangle.X = 36;
																rectangle.Y = 162;
															}
														}
														mergeUp = true;
														mergeLeft = true;
													}
													else
													{
														if (num43 == -2 && num48 == num && num45 == num && num46 == -2)
														{
															if (num50 == 0)
															{
																rectangle.X = 54;
																rectangle.Y = 90;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 54;
																	rectangle.Y = 126;
																}
																else
																{
																	rectangle.X = 54;
																	rectangle.Y = 162;
																}
															}
															mergeUp = true;
															mergeRight = true;
														}
														else
														{
															if (num43 == num && num48 == -2 && num45 == -2 && num46 == num)
															{
																if (num50 == 0)
																{
																	rectangle.X = 36;
																	rectangle.Y = 108;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 36;
																		rectangle.Y = 144;
																	}
																	else
																	{
																		rectangle.X = 36;
																		rectangle.Y = 180;
																	}
																}
																mergeDown = true;
																mergeLeft = true;
															}
															else
															{
																if (num43 == num && num48 == -2 && num45 == num && num46 == -2)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 54;
																		rectangle.Y = 108;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 54;
																			rectangle.Y = 144;
																		}
																		else
																		{
																			rectangle.X = 54;
																			rectangle.Y = 180;
																		}
																	}
																	mergeDown = true;
																	mergeRight = true;
																}
																else
																{
																	if (num43 == num && num48 == num && num45 == -2 && num46 == -2)
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 180;
																			rectangle.Y = 126;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 180;
																				rectangle.Y = 144;
																			}
																			else
																			{
																				rectangle.X = 180;
																				rectangle.Y = 162;
																			}
																		}
																		mergeLeft = true;
																		mergeRight = true;
																	}
																	else
																	{
																		if (num43 == -2 && num48 == -2 && num45 == num && num46 == num)
																		{
																			if (num50 == 0)
																			{
																				rectangle.X = 144;
																				rectangle.Y = 180;
																			}
																			else
																			{
																				if (num50 == 1)
																				{
																					rectangle.X = 162;
																					rectangle.Y = 180;
																				}
																				else
																				{
																					rectangle.X = 180;
																					rectangle.Y = 180;
																				}
																			}
																			mergeUp = true;
																			mergeDown = true;
																		}
																		else
																		{
																			if (num43 == -2 && num48 == num && num45 == -2 && num46 == -2)
																			{
																				if (num50 == 0)
																				{
																					rectangle.X = 198;
																					rectangle.Y = 90;
																				}
																				else
																				{
																					if (num50 == 1)
																					{
																						rectangle.X = 198;
																						rectangle.Y = 108;
																					}
																					else
																					{
																						rectangle.X = 198;
																						rectangle.Y = 126;
																					}
																				}
																				mergeUp = true;
																				mergeLeft = true;
																				mergeRight = true;
																			}
																			else
																			{
																				if (num43 == num && num48 == -2 && num45 == -2 && num46 == -2)
																				{
																					if (num50 == 0)
																					{
																						rectangle.X = 198;
																						rectangle.Y = 144;
																					}
																					else
																					{
																						if (num50 == 1)
																						{
																							rectangle.X = 198;
																							rectangle.Y = 162;
																						}
																						else
																						{
																							rectangle.X = 198;
																							rectangle.Y = 180;
																						}
																					}
																					mergeDown = true;
																					mergeLeft = true;
																					mergeRight = true;
																				}
																				else
																				{
																					if (num43 == -2 && num48 == -2 && num45 == num && num46 == -2)
																					{
																						if (num50 == 0)
																						{
																							rectangle.X = 216;
																							rectangle.Y = 144;
																						}
																						else
																						{
																							if (num50 == 1)
																							{
																								rectangle.X = 216;
																								rectangle.Y = 162;
																							}
																							else
																							{
																								rectangle.X = 216;
																								rectangle.Y = 180;
																							}
																						}
																						mergeUp = true;
																						mergeDown = true;
																						mergeRight = true;
																					}
																					else
																					{
																						if (num43 == -2 && num48 == -2 && num45 == -2 && num46 == num)
																						{
																							if (num50 == 0)
																							{
																								rectangle.X = 216;
																								rectangle.Y = 90;
																							}
																							else
																							{
																								if (num50 == 1)
																								{
																									rectangle.X = 216;
																									rectangle.Y = 108;
																								}
																								else
																								{
																									rectangle.X = 216;
																									rectangle.Y = 126;
																								}
																							}
																							mergeUp = true;
																							mergeDown = true;
																							mergeLeft = true;
																						}
																						else
																						{
																							if (num43 == -2 && num48 == -2 && num45 == -2 && num46 == -2)
																							{
																								if (num50 == 0)
																								{
																									rectangle.X = 108;
																									rectangle.Y = 198;
																								}
																								else
																								{
																									if (num50 == 1)
																									{
																										rectangle.X = 126;
																										rectangle.Y = 198;
																									}
																									else
																									{
																										rectangle.X = 144;
																										rectangle.Y = 198;
																									}
																								}
																								mergeUp = true;
																								mergeDown = true;
																								mergeLeft = true;
																								mergeRight = true;
																							}
																							else
																							{
																								if (num43 == num && num48 == num && num45 == num && num46 == num)
																								{
																									if (num42 == -2)
																									{
																										if (num50 == 0)
																										{
																											rectangle.X = 18;
																											rectangle.Y = 108;
																										}
																										else
																										{
																											if (num50 == 1)
																											{
																												rectangle.X = 18;
																												rectangle.Y = 144;
																											}
																											else
																											{
																												rectangle.X = 18;
																												rectangle.Y = 180;
																											}
																										}
																									}
																									if (num44 == -2)
																									{
																										if (num50 == 0)
																										{
																											rectangle.X = 0;
																											rectangle.Y = 108;
																										}
																										else
																										{
																											if (num50 == 1)
																											{
																												rectangle.X = 0;
																												rectangle.Y = 144;
																											}
																											else
																											{
																												rectangle.X = 0;
																												rectangle.Y = 180;
																											}
																										}
																									}
																									if (num47 == -2)
																									{
																										if (num50 == 0)
																										{
																											rectangle.X = 18;
																											rectangle.Y = 90;
																										}
																										else
																										{
																											if (num50 == 1)
																											{
																												rectangle.X = 18;
																												rectangle.Y = 126;
																											}
																											else
																											{
																												rectangle.X = 18;
																												rectangle.Y = 162;
																											}
																										}
																									}
																									if (num49 == -2)
																									{
																										if (num50 == 0)
																										{
																											rectangle.X = 0;
																											rectangle.Y = 90;
																										}
																										else
																										{
																											if (num50 == 1)
																											{
																												rectangle.X = 0;
																												rectangle.Y = 126;
																											}
																											else
																											{
																												rectangle.X = 0;
																												rectangle.Y = 162;
																											}
																										}
																									}
																								}
																							}
																						}
																					}
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
								else
								{
									if (num != 2 && num != 23 && num != 60 && num != 70 && num != 109 && num != 199)
									{
										if (num43 == -1 && num48 == -2 && num45 == num && num46 == num)
										{
											if (num50 == 0)
											{
												rectangle.X = 234;
												rectangle.Y = 0;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 252;
													rectangle.Y = 0;
												}
												else
												{
													rectangle.X = 270;
													rectangle.Y = 0;
												}
											}
											mergeDown = true;
										}
										else
										{
											if (num43 == -2 && num48 == -1 && num45 == num && num46 == num)
											{
												if (num50 == 0)
												{
													rectangle.X = 234;
													rectangle.Y = 18;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 252;
														rectangle.Y = 18;
													}
													else
													{
														rectangle.X = 270;
														rectangle.Y = 18;
													}
												}
												mergeUp = true;
											}
											else
											{
												if (num43 == num && num48 == num && num45 == -1 && num46 == -2)
												{
													if (num50 == 0)
													{
														rectangle.X = 234;
														rectangle.Y = 36;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 252;
															rectangle.Y = 36;
														}
														else
														{
															rectangle.X = 270;
															rectangle.Y = 36;
														}
													}
													mergeRight = true;
												}
												else
												{
													if (num43 == num && num48 == num && num45 == -2 && num46 == -1)
													{
														if (num50 == 0)
														{
															rectangle.X = 234;
															rectangle.Y = 54;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 252;
																rectangle.Y = 54;
															}
															else
															{
																rectangle.X = 270;
																rectangle.Y = 54;
															}
														}
														mergeLeft = true;
													}
												}
											}
										}
									}
									if (num43 != -1 && num48 != -1 && num45 == -1 && num46 == num)
									{
										if (num43 == -2 && num48 == num)
										{
											if (num50 == 0)
											{
												rectangle.X = 72;
												rectangle.Y = 144;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 72;
													rectangle.Y = 162;
												}
												else
												{
													rectangle.X = 72;
													rectangle.Y = 180;
												}
											}
											mergeUp = true;
										}
										else
										{
											if (num48 == -2 && num43 == num)
											{
												if (num50 == 0)
												{
													rectangle.X = 72;
													rectangle.Y = 90;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 72;
														rectangle.Y = 108;
													}
													else
													{
														rectangle.X = 72;
														rectangle.Y = 126;
													}
												}
												mergeDown = true;
											}
										}
									}
									else
									{
										if (num43 != -1 && num48 != -1 && num45 == num && num46 == -1)
										{
											if (num43 == -2 && num48 == num)
											{
												if (num50 == 0)
												{
													rectangle.X = 90;
													rectangle.Y = 144;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 90;
														rectangle.Y = 162;
													}
													else
													{
														rectangle.X = 90;
														rectangle.Y = 180;
													}
												}
												mergeUp = true;
											}
											else
											{
												if (num48 == -2 && num43 == num)
												{
													if (num50 == 0)
													{
														rectangle.X = 90;
														rectangle.Y = 90;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 90;
															rectangle.Y = 108;
														}
														else
														{
															rectangle.X = 90;
															rectangle.Y = 126;
														}
													}
													mergeDown = true;
												}
											}
										}
										else
										{
											if (num43 == -1 && num48 == num && num45 != -1 && num46 != -1)
											{
												if (num45 == -2 && num46 == num)
												{
													if (num50 == 0)
													{
														rectangle.X = 0;
														rectangle.Y = 198;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 18;
															rectangle.Y = 198;
														}
														else
														{
															rectangle.X = 36;
															rectangle.Y = 198;
														}
													}
													mergeLeft = true;
												}
												else
												{
													if (num46 == -2 && num45 == num)
													{
														if (num50 == 0)
														{
															rectangle.X = 54;
															rectangle.Y = 198;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 72;
																rectangle.Y = 198;
															}
															else
															{
																rectangle.X = 90;
																rectangle.Y = 198;
															}
														}
														mergeRight = true;
													}
												}
											}
											else
											{
												if (num43 == num && num48 == -1 && num45 != -1 && num46 != -1)
												{
													if (num45 == -2 && num46 == num)
													{
														if (num50 == 0)
														{
															rectangle.X = 0;
															rectangle.Y = 216;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 18;
																rectangle.Y = 216;
															}
															else
															{
																rectangle.X = 36;
																rectangle.Y = 216;
															}
														}
														mergeLeft = true;
													}
													else
													{
														if (num46 == -2 && num45 == num)
														{
															if (num50 == 0)
															{
																rectangle.X = 54;
																rectangle.Y = 216;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 72;
																	rectangle.Y = 216;
																}
																else
																{
																	rectangle.X = 90;
																	rectangle.Y = 216;
																}
															}
															mergeRight = true;
														}
													}
												}
												else
												{
													if (num43 != -1 && num48 != -1 && num45 == -1 && num46 == -1)
													{
														if (num43 == -2 && num48 == -2)
														{
															if (num50 == 0)
															{
																rectangle.X = 108;
																rectangle.Y = 216;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 108;
																	rectangle.Y = 234;
																}
																else
																{
																	rectangle.X = 108;
																	rectangle.Y = 252;
																}
															}
															mergeUp = true;
															mergeDown = true;
														}
														else
														{
															if (num43 == -2)
															{
																if (num50 == 0)
																{
																	rectangle.X = 126;
																	rectangle.Y = 144;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 126;
																		rectangle.Y = 162;
																	}
																	else
																	{
																		rectangle.X = 126;
																		rectangle.Y = 180;
																	}
																}
																mergeUp = true;
															}
															else
															{
																if (num48 == -2)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 126;
																		rectangle.Y = 90;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 126;
																			rectangle.Y = 108;
																		}
																		else
																		{
																			rectangle.X = 126;
																			rectangle.Y = 126;
																		}
																	}
																	mergeDown = true;
																}
															}
														}
													}
													else
													{
														if (num43 == -1 && num48 == -1 && num45 != -1 && num46 != -1)
														{
															if (num45 == -2 && num46 == -2)
															{
																if (num50 == 0)
																{
																	rectangle.X = 162;
																	rectangle.Y = 198;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 180;
																		rectangle.Y = 198;
																	}
																	else
																	{
																		rectangle.X = 198;
																		rectangle.Y = 198;
																	}
																}
																mergeLeft = true;
																mergeRight = true;
															}
															else
															{
																if (num45 == -2)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 0;
																		rectangle.Y = 252;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 18;
																			rectangle.Y = 252;
																		}
																		else
																		{
																			rectangle.X = 36;
																			rectangle.Y = 252;
																		}
																	}
																	mergeLeft = true;
																}
																else
																{
																	if (num46 == -2)
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 54;
																			rectangle.Y = 252;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 72;
																				rectangle.Y = 252;
																			}
																			else
																			{
																				rectangle.X = 90;
																				rectangle.Y = 252;
																			}
																		}
																		mergeRight = true;
																	}
																}
															}
														}
														else
														{
															if (num43 == -2 && num48 == -1 && num45 == -1 && num46 == -1)
															{
																if (num50 == 0)
																{
																	rectangle.X = 108;
																	rectangle.Y = 144;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 108;
																		rectangle.Y = 162;
																	}
																	else
																	{
																		rectangle.X = 108;
																		rectangle.Y = 180;
																	}
																}
																mergeUp = true;
															}
															else
															{
																if (num43 == -1 && num48 == -2 && num45 == -1 && num46 == -1)
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 108;
																		rectangle.Y = 90;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 108;
																			rectangle.Y = 108;
																		}
																		else
																		{
																			rectangle.X = 108;
																			rectangle.Y = 126;
																		}
																	}
																	mergeDown = true;
																}
																else
																{
																	if (num43 == -1 && num48 == -1 && num45 == -2 && num46 == -1)
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 0;
																			rectangle.Y = 234;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 18;
																				rectangle.Y = 234;
																			}
																			else
																			{
																				rectangle.X = 36;
																				rectangle.Y = 234;
																			}
																		}
																		mergeLeft = true;
																	}
																	else
																	{
																		if (num43 == -1 && num48 == -1 && num45 == -1 && num46 == -2)
																		{
																			if (num50 == 0)
																			{
																				rectangle.X = 54;
																				rectangle.Y = 234;
																			}
																			else
																			{
																				if (num50 == 1)
																				{
																					rectangle.X = 72;
																					rectangle.Y = 234;
																				}
																				else
																				{
																					rectangle.X = 90;
																					rectangle.Y = 234;
																				}
																			}
																			mergeRight = true;
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
							}
							if (rectangle.X < 0 || rectangle.Y < 0)
							{
								if (!flag4)
								{
									if (num43 > -1 && !TF.solid[num43] && num43 != num)
									{
										num43 = -1;
									}
									if (num48 > -1 && !TF.solid[num48] && num48 != num)
									{
										num48 = -1;
									}
									if (num45 > -1 && !TF.solid[num45] && num45 != num)
									{
										num45 = -1;
									}
									if (num46 > -1 && !TF.solid[num46] && num46 != num)
									{
										num46 = -1;
									}
									if (num42 > -1 && !TF.solid[num42] && num42 != num)
									{
										num42 = -1;
									}
									if (num44 > -1 && !TF.solid[num44] && num44 != num)
									{
										num44 = -1;
									}
									if (num47 > -1 && !TF.solid[num47] && num47 != num)
									{
										num47 = -1;
									}
									if (num49 > -1 && !TF.solid[num49] && num49 != num)
									{
										num49 = -1;
									}
								}
								if (num == 2 || num == 23 || num == 60 || num == 70 || num == 109 || num == 199 || TF.moss[num])
								{
									if (num43 == -2)
									{
										num43 = num;
									}
									if (num48 == -2)
									{
										num48 = num;
									}
									if (num45 == -2)
									{
										num45 = num;
									}
									if (num46 == -2)
									{
										num46 = num;
									}
									if (num42 == -2)
									{
										num42 = num;
									}
									if (num44 == -2)
									{
										num44 = num;
									}
									if (num47 == -2)
									{
										num47 = num;
									}
									if (num49 == -2)
									{
										num49 = num;
									}
								}
								if (num43 == num && num48 == num && (num45 == num & num46 == num))
								{
									if (num42 != num && num44 != num)
									{
										if (num50 == 0)
										{
											rectangle.X = 108;
											rectangle.Y = 18;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 126;
												rectangle.Y = 18;
											}
											else
											{
												rectangle.X = 144;
												rectangle.Y = 18;
											}
										}
									}
									else
									{
										if (num47 != num && num49 != num)
										{
											if (num50 == 0)
											{
												rectangle.X = 108;
												rectangle.Y = 36;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 126;
													rectangle.Y = 36;
												}
												else
												{
													rectangle.X = 144;
													rectangle.Y = 36;
												}
											}
										}
										else
										{
											if (num42 != num && num47 != num)
											{
												if (num50 == 0)
												{
													rectangle.X = 180;
													rectangle.Y = 0;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 180;
														rectangle.Y = 18;
													}
													else
													{
														rectangle.X = 180;
														rectangle.Y = 36;
													}
												}
											}
											else
											{
												if (num44 != num && num49 != num)
												{
													if (num50 == 0)
													{
														rectangle.X = 198;
														rectangle.Y = 0;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 198;
															rectangle.Y = 18;
														}
														else
														{
															rectangle.X = 198;
															rectangle.Y = 36;
														}
													}
												}
												else
												{
													if (num50 == 0)
													{
														rectangle.X = 18;
														rectangle.Y = 18;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 36;
															rectangle.Y = 18;
														}
														else
														{
															rectangle.X = 54;
															rectangle.Y = 18;
														}
													}
												}
											}
										}
									}
								}
								else
								{
									if (num43 != num && num48 == num && (num45 == num & num46 == num))
									{
										if (num50 == 0)
										{
											rectangle.X = 18;
											rectangle.Y = 0;
										}
										else
										{
											if (num50 == 1)
											{
												rectangle.X = 36;
												rectangle.Y = 0;
											}
											else
											{
												rectangle.X = 54;
												rectangle.Y = 0;
											}
										}
									}
									else
									{
										if (num43 == num && num48 != num && (num45 == num & num46 == num))
										{
											if (num50 == 0)
											{
												rectangle.X = 18;
												rectangle.Y = 36;
											}
											else
											{
												if (num50 == 1)
												{
													rectangle.X = 36;
													rectangle.Y = 36;
												}
												else
												{
													rectangle.X = 54;
													rectangle.Y = 36;
												}
											}
										}
										else
										{
											if (num43 == num && num48 == num && (num45 != num & num46 == num))
											{
												if (num50 == 0)
												{
													rectangle.X = 0;
													rectangle.Y = 0;
												}
												else
												{
													if (num50 == 1)
													{
														rectangle.X = 0;
														rectangle.Y = 18;
													}
													else
													{
														rectangle.X = 0;
														rectangle.Y = 36;
													}
												}
											}
											else
											{
												if (num43 == num && num48 == num && (num45 == num & num46 != num))
												{
													if (num50 == 0)
													{
														rectangle.X = 72;
														rectangle.Y = 0;
													}
													else
													{
														if (num50 == 1)
														{
															rectangle.X = 72;
															rectangle.Y = 18;
														}
														else
														{
															rectangle.X = 72;
															rectangle.Y = 36;
														}
													}
												}
												else
												{
													if (num43 != num && num48 == num && (num45 != num & num46 == num))
													{
														if (num50 == 0)
														{
															rectangle.X = 0;
															rectangle.Y = 54;
														}
														else
														{
															if (num50 == 1)
															{
																rectangle.X = 36;
																rectangle.Y = 54;
															}
															else
															{
																rectangle.X = 72;
																rectangle.Y = 54;
															}
														}
													}
													else
													{
														if (num43 != num && num48 == num && (num45 == num & num46 != num))
														{
															if (num50 == 0)
															{
																rectangle.X = 18;
																rectangle.Y = 54;
															}
															else
															{
																if (num50 == 1)
																{
																	rectangle.X = 54;
																	rectangle.Y = 54;
																}
																else
																{
																	rectangle.X = 90;
																	rectangle.Y = 54;
																}
															}
														}
														else
														{
															if (num43 == num && num48 != num && (num45 != num & num46 == num))
															{
																if (num50 == 0)
																{
																	rectangle.X = 0;
																	rectangle.Y = 72;
																}
																else
																{
																	if (num50 == 1)
																	{
																		rectangle.X = 36;
																		rectangle.Y = 72;
																	}
																	else
																	{
																		rectangle.X = 72;
																		rectangle.Y = 72;
																	}
																}
															}
															else
															{
																if (num43 == num && num48 != num && (num45 == num & num46 != num))
																{
																	if (num50 == 0)
																	{
																		rectangle.X = 18;
																		rectangle.Y = 72;
																	}
																	else
																	{
																		if (num50 == 1)
																		{
																			rectangle.X = 54;
																			rectangle.Y = 72;
																		}
																		else
																		{
																			rectangle.X = 90;
																			rectangle.Y = 72;
																		}
																	}
																}
																else
																{
																	if (num43 == num && num48 == num && (num45 != num & num46 != num))
																	{
																		if (num50 == 0)
																		{
																			rectangle.X = 90;
																			rectangle.Y = 0;
																		}
																		else
																		{
																			if (num50 == 1)
																			{
																				rectangle.X = 90;
																				rectangle.Y = 18;
																			}
																			else
																			{
																				rectangle.X = 90;
																				rectangle.Y = 36;
																			}
																		}
																	}
																	else
																	{
																		if (num43 != num && num48 != num && (num45 == num & num46 == num))
																		{
																			if (num50 == 0)
																			{
																				rectangle.X = 108;
																				rectangle.Y = 72;
																			}
																			else
																			{
																				if (num50 == 1)
																				{
																					rectangle.X = 126;
																					rectangle.Y = 72;
																				}
																				else
																				{
																					rectangle.X = 144;
																					rectangle.Y = 72;
																				}
																			}
																		}
																		else
																		{
																			if (num43 != num && num48 == num && (num45 != num & num46 != num))
																			{
																				if (num50 == 0)
																				{
																					rectangle.X = 108;
																					rectangle.Y = 0;
																				}
																				else
																				{
																					if (num50 == 1)
																					{
																						rectangle.X = 126;
																						rectangle.Y = 0;
																					}
																					else
																					{
																						rectangle.X = 144;
																						rectangle.Y = 0;
																					}
																				}
																			}
																			else
																			{
																				if (num43 == num && num48 != num && (num45 != num & num46 != num))
																				{
																					if (num50 == 0)
																					{
																						rectangle.X = 108;
																						rectangle.Y = 54;
																					}
																					else
																					{
																						if (num50 == 1)
																						{
																							rectangle.X = 126;
																							rectangle.Y = 54;
																						}
																						else
																						{
																							rectangle.X = 144;
																							rectangle.Y = 54;
																						}
																					}
																				}
																				else
																				{
																					if (num43 != num && num48 != num && (num45 != num & num46 == num))
																					{
																						if (num50 == 0)
																						{
																							rectangle.X = 162;
																							rectangle.Y = 0;
																						}
																						else
																						{
																							if (num50 == 1)
																							{
																								rectangle.X = 162;
																								rectangle.Y = 18;
																							}
																							else
																							{
																								rectangle.X = 162;
																								rectangle.Y = 36;
																							}
																						}
																					}
																					else
																					{
																						if (num43 != num && num48 != num && (num45 == num & num46 != num))
																						{
																							if (num50 == 0)
																							{
																								rectangle.X = 216;
																								rectangle.Y = 0;
																							}
																							else
																							{
																								if (num50 == 1)
																								{
																									rectangle.X = 216;
																									rectangle.Y = 18;
																								}
																								else
																								{
																									rectangle.X = 216;
																									rectangle.Y = 36;
																								}
																							}
																						}
																						else
																						{
																							if (num43 != num && num48 != num && (num45 != num & num46 != num))
																							{
																								if (num50 == 0)
																								{
																									rectangle.X = 162;
																									rectangle.Y = 54;
																								}
																								else
																								{
																									if (num50 == 1)
																									{
																										rectangle.X = 180;
																										rectangle.Y = 54;
																									}
																									else
																									{
																										rectangle.X = 198;
																										rectangle.Y = 54;
																									}
																								}
																							}
																						}
																					}
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
							}
							if (rectangle.X <= -1 || rectangle.Y <= -1)
							{
								if (num50 <= 0)
								{
									rectangle.X = 18;
									rectangle.Y = 18;
								}
								else
								{
									if (num50 == 1)
									{
										rectangle.X = 36;
										rectangle.Y = 18;
									}
								}
								if (num50 >= 2)
								{
									rectangle.X = 54;
									rectangle.Y = 18;
								}
							}
							S_frameX(i, j, rectangle.X);
							S_frameY(i, j, rectangle.Y);
							if (num == 52 || num == 62 || num == 115 || num == 205)
							{
								if (true)
								{
									if (!G_active(i, j - 1))
									{
										num43 = -1;
									}
									else
									{
										num43 = G_type(i, j - 1);
									}
								}
								else
								{
									num43 = num;
								}
								if ((num == 52 || num == 205) && (num43 == 109 || num43 == 115))
								{
									S_type(i, j, 115);
									SquareTileFrame(i, j, true);
									return;
								}
								if ((num == 115 || num == 205) && (num43 == 2 || num43 == 52))
								{
									S_type(i, j, 52);
									SquareTileFrame(i, j, true);
									return;
								}
								if ((num == 52 || num == 115) && (num43 == 199 || num43 == 205))
								{
									S_type(i, j, 205);
									SquareTileFrame(i, j, true);
									return;
								}
								if (num43 != num)
								{
									let flag5 = false;
									if (num43 == -1)
									{
										flag5 = true;
									}
									if (num == 52 && num43 != 2 && num43 != 192)
									{
										flag5 = true;
									}
									if (num == 62 && num43 != 60)
									{
										flag5 = true;
									}
									if (num == 115 && num43 != 109)
									{
										flag5 = true;
									}
									if (num == 205 && num43 != 199)
									{
										flag5 = true;
									}
									if (flag5)
									{
										TF_killTile(i, j, false, false, false);
									}
								}
							}
  }
}

/* WorldGen.WallFrame */
function WallFrame(i, j, resetFrame) {
  if (i < 0 || j < 0 || i >= World.W || j >= World.H) return;
  const _maxX = World.W, _maxY = World.H;

			if (i < 0 || j < 0 || i >= _maxX || j >= _maxY || false)
			{
				return;
			}
			if (G_wall(i, j) == 0)
			{
				S_wallColor(i, j, 0);
				return;
			}
			let num = -1;
			let num2 = -1;
			let num3 = -1;
			let num4 = -1;
			let num5 = -1;
			let num6 = -1;
			let num7 = -1;
			let num8 = -1;
			let wall = G_wall(i, j);
			if (wall == 0)
			{
				return;
			}
			S_wallFrameX(i, j, );
			S_wallFrameY(i, j, );
			const rectangle = { X: -1, Y: -1 };
			rectangle.X = -1;
			rectangle.Y = -1;
			if (i - 1 < 0)
			{
				num = wall;
				num4 = wall;
				num6 = wall;
			}
			if (i + 1 >= _maxX)
			{
				num3 = wall;
				num5 = wall;
				num8 = wall;
			}
			if (j - 1 < 0)
			{
				num = wall;
				num2 = wall;
				num3 = wall;
			}
			if (j + 1 >= _maxY)
			{
				num6 = wall;
				num7 = wall;
				num8 = wall;
			}
			if (i - 1 >= 0 && true)
			{
				num4 = G_wall(i - 1, j);
			}
			if (i + 1 < _maxX && true)
			{
				num5 = G_wall(i + 1, j);
			}
			if (j - 1 >= 0 && true)
			{
				num2 = G_wall(i, j - 1);
			}
			if (j + 1 < _maxY && true)
			{
				num7 = G_wall(i, j + 1);
			}
			if (i - 1 >= 0 && j - 1 >= 0 && true)
			{
				num = G_wall(i - 1, j - 1);
			}
			if (i + 1 < _maxX && j - 1 >= 0 && true)
			{
				num3 = G_wall(i + 1, j - 1);
			}
			if (i - 1 >= 0 && j + 1 < _maxY && true)
			{
				num6 = G_wall(i - 1, j + 1);
			}
			if (i + 1 < _maxX && j + 1 < _maxY && true)
			{
				num8 = G_wall(i + 1, j + 1);
			}
			if (num7 > 0)
			{
				num7 = wall;
			}
			if (num6 > 0)
			{
			}
			if (num8 > 0)
			{
			}
			if (num2 > 0)
			{
				num2 = wall;
			}
			if (num > 0)
			{
			}
			if (num3 > 0)
			{
			}
			if (num4 > 0)
			{
				num4 = wall;
			}
			if (num5 > 0)
			{
				num5 = wall;
			}
			let num9;
			if (resetFrame)
			{
				num9 = rnd(0, 3);
				S_wallFrameNumber(i, j, num9);
			}
			else
			{
				num9 = S_wallFrameNumber(i, j, );
			}
			if (rectangle.X < 0 || rectangle.Y < 0)
			{
				if (num2 == wall && num7 == wall && (num4 == wall & num5 == wall))
				{
					if (i % 3 == 1 && j % 3 == 1)
					{
						if (num9 == 0)
						{
							rectangle.X = 108;
							rectangle.Y = 18;
						}
						if (num9 == 1)
						{
							rectangle.X = 126;
							rectangle.Y = 18;
						}
						if (num9 == 2)
						{
							rectangle.X = 144;
							rectangle.Y = 18;
						}
					}
					else
					{
						if (i % 3 == 0 && j % 3 == 0)
						{
							if (num9 == 0)
							{
								rectangle.X = 108;
								rectangle.Y = 36;
							}
							if (num9 == 1)
							{
								rectangle.X = 126;
								rectangle.Y = 36;
							}
							if (num9 == 2)
							{
								rectangle.X = 144;
								rectangle.Y = 36;
							}
						}
						else
						{
							if (i % 3 == 2 && j % 3 == 1)
							{
								if (num9 == 0)
								{
									rectangle.X = 180;
									rectangle.Y = 0;
								}
								if (num9 == 1)
								{
									rectangle.X = 180;
									rectangle.Y = 18;
								}
								if (num9 == 2)
								{
									rectangle.X = 180;
									rectangle.Y = 36;
								}
							}
							else
							{
								if (i % 3 == 1 && j % 3 == 2)
								{
									if (num9 == 0)
									{
										rectangle.X = 198;
										rectangle.Y = 0;
									}
									if (num9 == 1)
									{
										rectangle.X = 198;
										rectangle.Y = 18;
									}
									if (num9 == 2)
									{
										rectangle.X = 198;
										rectangle.Y = 36;
									}
								}
								else
								{
									if (num9 == 0)
									{
										rectangle.X = 18;
										rectangle.Y = 18;
									}
									if (num9 == 1)
									{
										rectangle.X = 36;
										rectangle.Y = 18;
									}
									if (num9 == 2)
									{
										rectangle.X = 54;
										rectangle.Y = 18;
									}
								}
							}
						}
					}
				}
				else
				{
					if (num2 != wall && num7 == wall && (num4 == wall & num5 == wall))
					{
						if (num9 == 0)
						{
							rectangle.X = 18;
							rectangle.Y = 0;
						}
						if (num9 == 1)
						{
							rectangle.X = 36;
							rectangle.Y = 0;
						}
						if (num9 == 2)
						{
							rectangle.X = 54;
							rectangle.Y = 0;
						}
					}
					else
					{
						if (num2 == wall && num7 != wall && (num4 == wall & num5 == wall))
						{
							if (num9 == 0)
							{
								rectangle.X = 18;
								rectangle.Y = 36;
							}
							if (num9 == 1)
							{
								rectangle.X = 36;
								rectangle.Y = 36;
							}
							if (num9 == 2)
							{
								rectangle.X = 54;
								rectangle.Y = 36;
							}
						}
						else
						{
							if (num2 == wall && num7 == wall && (num4 != wall & num5 == wall))
							{
								if (num9 == 0)
								{
									rectangle.X = 0;
									rectangle.Y = 0;
								}
								if (num9 == 1)
								{
									rectangle.X = 0;
									rectangle.Y = 18;
								}
								if (num9 == 2)
								{
									rectangle.X = 0;
									rectangle.Y = 36;
								}
							}
							else
							{
								if (num2 == wall && num7 == wall && (num4 == wall & num5 != wall))
								{
									if (num9 == 0)
									{
										rectangle.X = 72;
										rectangle.Y = 0;
									}
									if (num9 == 1)
									{
										rectangle.X = 72;
										rectangle.Y = 18;
									}
									if (num9 == 2)
									{
										rectangle.X = 72;
										rectangle.Y = 36;
									}
								}
								else
								{
									if (num2 != wall && num7 == wall && (num4 != wall & num5 == wall))
									{
										if (num9 == 0)
										{
											rectangle.X = 0;
											rectangle.Y = 54;
										}
										if (num9 == 1)
										{
											rectangle.X = 36;
											rectangle.Y = 54;
										}
										if (num9 == 2)
										{
											rectangle.X = 72;
											rectangle.Y = 54;
										}
									}
									else
									{
										if (num2 != wall && num7 == wall && (num4 == wall & num5 != wall))
										{
											if (num9 == 0)
											{
												rectangle.X = 18;
												rectangle.Y = 54;
											}
											if (num9 == 1)
											{
												rectangle.X = 54;
												rectangle.Y = 54;
											}
											if (num9 == 2)
											{
												rectangle.X = 90;
												rectangle.Y = 54;
											}
										}
										else
										{
											if (num2 == wall && num7 != wall && (num4 != wall & num5 == wall))
											{
												if (num9 == 0)
												{
													rectangle.X = 0;
													rectangle.Y = 72;
												}
												if (num9 == 1)
												{
													rectangle.X = 36;
													rectangle.Y = 72;
												}
												if (num9 == 2)
												{
													rectangle.X = 72;
													rectangle.Y = 72;
												}
											}
											else
											{
												if (num2 == wall && num7 != wall && (num4 == wall & num5 != wall))
												{
													if (num9 == 0)
													{
														rectangle.X = 18;
														rectangle.Y = 72;
													}
													if (num9 == 1)
													{
														rectangle.X = 54;
														rectangle.Y = 72;
													}
													if (num9 == 2)
													{
														rectangle.X = 90;
														rectangle.Y = 72;
													}
												}
												else
												{
													if (num2 == wall && num7 == wall && (num4 != wall & num5 != wall))
													{
														if (num9 == 0)
														{
															rectangle.X = 90;
															rectangle.Y = 0;
														}
														if (num9 == 1)
														{
															rectangle.X = 90;
															rectangle.Y = 18;
														}
														if (num9 == 2)
														{
															rectangle.X = 90;
															rectangle.Y = 36;
														}
													}
													else
													{
														if (num2 != wall && num7 != wall && (num4 == wall & num5 == wall))
														{
															if (num9 == 0)
															{
																rectangle.X = 108;
																rectangle.Y = 72;
															}
															if (num9 == 1)
															{
																rectangle.X = 126;
																rectangle.Y = 72;
															}
															if (num9 == 2)
															{
																rectangle.X = 144;
																rectangle.Y = 72;
															}
														}
														else
														{
															if (num2 != wall && num7 == wall && (num4 != wall & num5 != wall))
															{
																if (num9 == 0)
																{
																	rectangle.X = 108;
																	rectangle.Y = 0;
																}
																if (num9 == 1)
																{
																	rectangle.X = 126;
																	rectangle.Y = 0;
																}
																if (num9 == 2)
																{
																	rectangle.X = 144;
																	rectangle.Y = 0;
																}
															}
															else
															{
																if (num2 == wall && num7 != wall && (num4 != wall & num5 != wall))
																{
																	if (num9 == 0)
																	{
																		rectangle.X = 108;
																		rectangle.Y = 54;
																	}
																	if (num9 == 1)
																	{
																		rectangle.X = 126;
																		rectangle.Y = 54;
																	}
																	if (num9 == 2)
																	{
																		rectangle.X = 144;
																		rectangle.Y = 54;
																	}
																}
																else
																{
																	if (num2 != wall && num7 != wall && (num4 != wall & num5 == wall))
																	{
																		if (num9 == 0)
																		{
																			rectangle.X = 162;
																			rectangle.Y = 0;
																		}
																		if (num9 == 1)
																		{
																			rectangle.X = 162;
																			rectangle.Y = 18;
																		}
																		if (num9 == 2)
																		{
																			rectangle.X = 162;
																			rectangle.Y = 36;
																		}
																	}
																	else
																	{
																		if (num2 != wall && num7 != wall && (num4 == wall & num5 != wall))
																		{
																			if (num9 == 0)
																			{
																				rectangle.X = 216;
																				rectangle.Y = 0;
																			}
																			if (num9 == 1)
																			{
																				rectangle.X = 216;
																				rectangle.Y = 18;
																			}
																			if (num9 == 2)
																			{
																				rectangle.X = 216;
																				rectangle.Y = 36;
																			}
																		}
																		else
																		{
																			if (num2 != wall && num7 != wall && (num4 != wall & num5 != wall))
																			{
																				if (num9 == 0)
																				{
																					rectangle.X = 162;
																					rectangle.Y = 54;
																				}
																				if (num9 == 1)
																				{
																					rectangle.X = 180;
																					rectangle.Y = 54;
																				}
																				if (num9 == 2)
																				{
																					rectangle.X = 198;
																					rectangle.Y = 54;
																				}
																			}
																		}
																	}
																}
															}
														}
													}
												}
											}
										}
									}
								}
							}
						}
					}
				}
			}
			if (rectangle.X <= -1 || rectangle.Y <= -1)
			{
				if (num9 <= 0)
				{
					rectangle.X = 18;
					rectangle.Y = 18;
				}
				if (num9 == 1)
				{
					rectangle.X = 36;
					rectangle.Y = 18;
				}
				if (num9 >= 2)
				{
					rectangle.X = 54;
					rectangle.Y = 18;
				}
			}
			S_wallFrameX(i, j, (rectangle.X));
			S_wallFrameY(i, j, (rectangle.Y));
		
}
function SquareTileFrame(i, j, resetFrame) {
  if (resetFrame === undefined) resetFrame = true;
  TileFrame(i - 1, j - 1, false, false); TileFrame(i - 1, j, false, false); TileFrame(i - 1, j + 1, false, false);
  TileFrame(i, j - 1, false, false); TileFrame(i, j, resetFrame, false); TileFrame(i, j + 1, false, false);
  TileFrame(i + 1, j - 1, false, false); TileFrame(i + 1, j, false, false); TileFrame(i + 1, j + 1, false, false);
}
function SquareWallFrame(i, j, resetFrame) {
  if (resetFrame === undefined) resetFrame = true;
  WallFrame(i - 1, j - 1, false); WallFrame(i - 1, j, false); WallFrame(i - 1, j + 1, false);
  WallFrame(i, j - 1, false); WallFrame(i, j, resetFrame); WallFrame(i, j + 1, false);
  WallFrame(i + 1, j - 1, false); WallFrame(i + 1, j, false); WallFrame(i + 1, j + 1, false);
}
