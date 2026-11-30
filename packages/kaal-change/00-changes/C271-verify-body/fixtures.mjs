// Shared facts for the Cases of change/C271: declarations and bodies as the judge is given them (change/F94).
export const guidance = (g) => `<!-- ${g} -->`;
export const declarations = [
  { type: 'PLAN', chapters: [{ name: 'Change', guidance: 'One line.' }, { name: 'From', guidance: 'A.' }, { name: 'To', guidance: 'B.' }, { name: 'Because', guidance: 'X.' }] },
  { type: 'DO', chapters: [{ name: 'Change', guidance: 'One line.' }, { name: 'Implement', guidance: 'What.' }, { name: 'Refactor', guidance: 'Why.' }] },
  { type: 'HOTFIX', visible: '**Change envelope.** The evidence is in the files of the Change.', chapters: [{ name: 'Change', guidance: 'One line.' }, { name: 'Defect', guidance: 'Which.' }] },
];
// A body made from chapters: `[name, text]` pairs, with the declared visible text first if given.
export const bodyOf = (pairs, { visible } = {}) => (visible ? visible + '\n\n' : '') + pairs.map(([n, t]) => `## ${n}\n\n${t}\n`).join('\n');
export const plan = () => bodyOf([['Change', 'change/C1 x: y'], ['From', 'a'], ['To', 'b'], ['Because', 'c']]);
export const hotfix = () => bodyOf([['Change', 'change/C1 x'], ['Defect', 'change/D1 broken']], { visible: declarations[2].visible });
