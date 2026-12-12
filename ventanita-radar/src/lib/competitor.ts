// Decides which newly opened businesses count as COMPETITORS for this owner.
// Used before Claude sees the data, so the "competitor" tag is a rule we control,
// not a guess by the model.
//
// Inputs come straight from Miami-Dade's business tax records, e.g.
//   businessType: "cafecito window"           (what the owner typed)
//   classDesc:    "Eating establishments or Catering businesses"  (county category)
//   busName:      "100 MONTADITOS"

// Each group: words the OWNER might type -> words that mark a rival in the county record.
const GROUPS: { owner: string[]; rivalCategory: string[]; rivalName: string[] }[] = [
  {
    owner: ["cafe", "café", "coffee", "cafecito", "ventanita", "bakery", "panader", "pasteli", "restaurant", "food", "comida", "cuban"],
    rivalCategory: ["eating", "catering", "food"],
    rivalName: ["cafe", "café", "coffee", "bakery", "panader", "pasteli", "restaurant", "grill", "kitchen"],
  },
  {
    owner: ["salon", "barber", "hair", "nail", "beauty", "spa", "braid", "lash"],
    rivalCategory: ["barber", "beauty", "cosmetolog"],
    rivalName: ["salon", "barber", "hair", "nail", "beauty", "spa", "braid", "lash"],
  },
  {
    owner: ["grocery", "bodega", "market", "mini mart", "convenience"],
    rivalCategory: ["grocery", "food store"],
    rivalName: ["market", "mart", "bodega", "grocery"],
  },
];

export function isCompetitor(businessType: string, classDesc: string, busName: string): boolean {
  const owner = businessType.toLowerCase();
  const cat = classDesc.toLowerCase();
  const name = busName.toLowerCase();
  return GROUPS.some(
    (g) =>
      g.owner.some((w) => owner.includes(w)) &&
      (g.rivalCategory.some((w) => cat.includes(w)) || g.rivalName.some((w) => name.includes(w))),
  );
}
