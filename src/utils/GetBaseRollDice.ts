export function GetBaseRollDice(advantageMode = "normal") {
  if (advantageMode === "advantage") {
    return "2d20kh1";
  }
  if (advantageMode === "disadvantage") {
    return "2d20kl1";
  }
  return "1d20";
}
