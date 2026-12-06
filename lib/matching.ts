export type Person = {
  id: string;
  name: string;
  family_group?: string | null;
};

function clean(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ").replace(/\s+/g, " ").trim();
}

// Supports "First Last", "First Middle Last", and "Surname, Given names".
export function surnameParts(fullName: string): string[] {
  const name = clean(fullName);
  if (!name) return [];
  let surname = "";
  if (name.includes(",")) {
    surname = name.split(",")[0].trim();
  } else {
    const tokens = name.split(" ").filter(Boolean);
    surname = tokens[tokens.length - 1] || "";
  }
  return surname.split(/[\s'-]+/).filter(Boolean);
}

function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = old;
    }
  }
  return row[b.length];
}

function similarSurname(a: Person, b: Person) {
  const left = surnameParts(a.name);
  const right = surnameParts(b.name);
  if (!left.length || !right.length) return false;
  // Exact, compound, hyphenated and token overlap are all treated as a family match.
  if (left.some(x => right.includes(x))) return true;
  // Catch obvious spelling variants without treating short/common fragments as a match.
  return left.some(x => right.some(y => {
    if (Math.min(x.length, y.length) < 6) return false;
    const distance = editDistance(x, y);
    return distance <= 1 && distance / Math.max(x.length, y.length) <= 0.15;
  }));
}

export function isBlockedPair(a: Person, b: Person) {
  if (a.id === b.id) return true;
  const groupA = clean(a.family_group || "");
  const groupB = clean(b.family_group || "");
  if (groupA && groupB && groupA === groupB) return true;
  return similarSurname(a, b);
}

// Randomized augmenting-path matching. Finds a complete one-to-one assignment
// or reports that the participant set has no valid complete solution.
export function generateAssignments(people: Person[]) {
  if (people.length < 2) throw new Error("Add at least two participants before drawing.");
  const shuffled = [...people].sort(() => Math.random() - 0.5);
  const options = new Map<string, string[]>();
  for (const giver of shuffled) {
    const candidates = shuffled.filter(recipient => !isBlockedPair(giver, recipient))
      .sort(() => Math.random() - 0.5).map(p => p.id);
    if (!candidates.length) throw new Error(`${giver.name} has no eligible recipient. Review surname groups or add participants.`);
    options.set(giver.id, candidates);
  }

  // Process the most constrained givers first, with random tie-breaking.
  const order = [...shuffled].sort((a, b) =>
    (options.get(a.id)!.length - options.get(b.id)!.length) || (Math.random() - 0.5)
  );
  const recipientToGiver = new Map<string, string>();

  function assign(giverId: string, visited: Set<string>): boolean {
    for (const recipientId of options.get(giverId)!) {
      if (visited.has(recipientId)) continue;
      visited.add(recipientId);
      const previousGiver = recipientToGiver.get(recipientId);
      if (!previousGiver || assign(previousGiver, visited)) {
        recipientToGiver.set(recipientId, giverId);
        return true;
      }
    }
    return false;
  }

  for (const giver of order) {
    if (!assign(giver.id, new Set())) {
      throw new Error("A complete valid draw is not possible with the current surname restrictions. Add participants or review family groups, then try again.");
    }
  }

  return [...recipientToGiver.entries()].map(([recipient_id, giver_id]) => ({ giver_id, recipient_id }));
}
