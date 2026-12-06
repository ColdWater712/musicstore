/**
 * Warna panggung untuk tiap finish: sengaja berlawanan dengan warna alatnya supaya
 * alatnya menonjol. `ink` adalah warna teks di atasnya (kontras minimal 4,5:1).
 */
const DARK = "#0b0b0b";
const LIGHT = "#ffffff";

const STAGE: Record<string, { bg: string; ink: string }> = {
  arang: { bg: "#f2b705", ink: DARK },
  gading: { bg: "#c8321f", ink: LIGHT },
  delima: { bg: "#0c6f6e", ink: LIGHT },
  pantai: { bg: "#f26a2e", ink: DARK },
  pinus: { bg: "#f4a9bd", ink: DARK },
  mustard: { bg: "#2438a6", ink: LIGHT },
  mint: { bg: "#b42a45", ink: LIGHT },
  bara: { bg: "#123c8c", ink: LIGHT },
  kabut: { bg: "#a3331f", ink: LIGHT },
  lumut: { bg: "#eaa12f", ink: DARK },
  madu: { bg: "#1f4fd1", ink: LIGHT },
  cherry: { bg: "#f2c14e", ink: DARK },
  maple: { bg: "#1b6147", ink: LIGHT },
  ash: { bg: "#8c2f1b", ink: LIGHT },
  walnut: { bg: "#7fc8c0", ink: DARK },
};

export const stageFor = (finish: string) => STAGE[finish] ?? STAGE.madu;
