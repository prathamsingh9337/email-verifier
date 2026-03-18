import levenshtein from "fast-levenshtein";

const commonDomains = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
];

export function getDidYouMean(email) {
  if (!email || !email.includes("@")) return null;

  const [user, domain] = email.split("@");

  let bestMatch = null;
  let minDistance = Infinity;

  for (let d of commonDomains) {
    const dist = levenshtein.get(domain, d);

    if (dist <= 2 && dist < minDistance) {
      minDistance = dist;
      bestMatch = d;
    }
  }

  return bestMatch ? `${user}@${bestMatch}` : null;
}