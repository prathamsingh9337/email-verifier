import dns from "dns/promises";

export async function getMXRecords(domain) {
  const records = await dns.resolveMx(domain);

  if (!records || records.length === 0) {
    throw new Error("No MX records found");
  }

  return records.sort((a, b) => a.priority - b.priority);
}