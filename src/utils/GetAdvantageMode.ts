export function GetAdvantageMode(
  event: PointerEvent,
): "normal" | "advantage" | "disadvantage" {
  if (event.altKey) {
    return "advantage";
  } else if (event.ctrlKey) {
    return "disadvantage";
  }
  return "normal";
}
