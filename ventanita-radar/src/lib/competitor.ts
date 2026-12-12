// Decides which newly opened businesses count as COMPETITORS for this owner.
// Used before Claude sees the data, so the "competitor" tag is a rule we control,
// not a guess by the model.
//
// Inputs come straight from Miami-Dade's business tax records, e.g.
//   businessType: "cafecito window"           (what the owner typed)
//   classDesc:    "Eating establishments or Catering businesses"  (county category)
//   busName:      "100 MONTADITOS"
export function isCompetitor(businessType: string, classDesc: string, busName: string): boolean {
  // TODO(human): return true when this new business competes with the owner.
  return false;
}
