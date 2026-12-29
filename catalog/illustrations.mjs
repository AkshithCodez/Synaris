// Original Synaris teaching diagrams. Joint rotations, no downloaded artwork.
const ink = "#b9addf",
  skin = "#e1d6ff",
  violet = "#995eff";
function limb(d, color = ink, width = 19) {
  return (
    '<path d="' +
    d +
    '" fill="none" stroke="' +
    color +
    '" stroke-width="' +
    width +
    '" stroke-linecap="round" stroke-linejoin="round"/>'
  );
}
function head(x, y) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ')"><rect x="-16" y="-21" width="32" height="43" rx="15" fill="' +
    skin +
    '"/><path d="M-16 2V-12Q-15-27 0-25L15-20V-8L2-12L-8-7L-10 4Z" fill="#574578"/></g>'
  );
}
function frame(body) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 360">' +
    '<ellipse cx="190" cy="326" rx="143" ry="7" fill="#090819" opacity=".65"/>' +
    body +
    "</svg>"
  );
}
function move(moving, kind, from, to) {
  if (!moving) return "";
  return (
    '<animateTransform attributeName="transform" type="' +
    kind +
    '" values="' +
    from +
    ";" +
    to +
    ";" +
    from +
    '" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/>'
  );
}
function weight(x, y, hammer) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ')">' +
    (hammer
      ? '<rect x="-4" y="-16" width="8" height="32" fill="#eeeaff"/><path d="M-13-22H13V-11H-13ZM-13 11H13V22H-13Z" fill="#a282ff"/>'
      : '<circle r="16" fill="#38265f" stroke="#bd9dff" stroke-width="3"/><circle r="6" fill="#d5bbff"/>') +
    "</g>"
  );
}
function standing(id, moving) {
  const curl = id === "curl" || id === "hammer";
  const shrug = id === "shrug";
  const leg =
    limb("M183 183L174 247L167 310", ink, 22) +
    limb("M183 183L174 222", "#51416e", 30) +
    limb("M166 315L150 317", "#a77aff", 13);
  const mirror = (body) =>
    '<g transform="translate(380 0) scale(-1 1)">' + body + "</g>";
  const legs =
    leg +
    (curl ? '<g transform="translate(15 0)">' + leg + "</g>" : mirror(leg));
  const torso =
    '<path d="M' +
    (curl
      ? "169 85Q189 74 207 90L205 175H169Z"
      : "145 92Q190 64 235 92L215 166L216 182H164L165 166Z") +
    '" fill="#6348a7"/>' +
    limb("M190 66V87", skin, 19) +
    head(190, 51);
  if (curl) {
    const arm =
      limb("M188 97L186 158", violet, 23) +
      '<g transform="rotate(-12 186 158)">' +
      move(moving, "rotate", "-12 186 158", "-135 186 158") +
      limb("M186 158L186 218", skin, 16) +
      weight(186, 218, id === "hammer") +
      "</g>";
    return frame(legs + torso + arm);
  }
  const arm =
    '<g transform="rotate(0 145 98)">' +
    (shrug
      ? move(moving, "translate", "0 0", "0 -12")
      : move(moving, "rotate", "0 145 98", "82 145 98")) +
    limb("M145 98L137 156", ink, 18) +
    limb("M137 156L134 211", skin, 15) +
    limb("M145 98L143 111", shrug ? ink : violet, 23) +
    weight(134, 211, true) +
    "</g>";
  const trap = shrug
    ? "<g>" +
      move(moving, "translate", "0 0", "0 -12") +
      limb("M146 96L172 85M234 96L208 85", violet, 14) +
      "</g>"
    : "";
  return frame(legs + torso + trap + arm + mirror(arm));
}
export const animated = ["curl", "hammer", "lateral", "shrug"];
export const still = {
  plank: frame(
    limb("M82 314H306", "#554182", 6) +
      limb("M121 224L199 252L266 278L319 300L312 314", ink, 20) +
      limb("M121 224L201 253", violet, 36) +
      limb("M121 224L118 303L54 303", skin, 16) +
      limb("M120 224L93 220", skin, 17) +
      head(85, 219),
  ),
  "side-plank": frame(
    limb("M51 317H346", "#554182", 6) +
      limb("M99 220L206 260L335 308", ink, 21) +
      limb("M99 220L206 260", violet, 36) +
      limb("M99 220L98 305L45 305", skin, 16) +
      limb("M100 218L161 209L191 252", skin, 14) +
      limb("M99 220L74 208", skin, 17) +
      head(65, 206),
  ),
};
export function diagrams() {
  const files = {};
  for (const id of animated) {
    files[id + ".svg"] = standing(id, true);
    files[id + "-poster.svg"] = standing(id, false);
  }
  for (const [id, svg] of Object.entries(still)) files[id + ".svg"] = svg;
  return files;
}
