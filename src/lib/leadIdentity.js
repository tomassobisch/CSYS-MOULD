// ==============================================================================
// IDENTIDAD DE EMPRESA
// Una misma empresa puede estar guardada con varios IDs (copias antiguas del
// rastreador web "discovered-...", "startup-real-...", "lead-real-..."). Estas
// claves (dominio del correo y nombre normalizado) permiten reconocerla siempre.
// ==============================================================================
const GENERIC_DOMAINS = new Set(['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.es', 'icloud.com', 'live.com']);

export const normalizeCompanyName = (name) =>
  String(name || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/\b(s\.?\s?l\.?\s?u?|s\.?\s?a\.?\s?u?|ag|gmbh|ltd|inc|group|grupo)\b\.?/g, ' ')
    .replace(/[^a-z0-9]/g, '');

const emailDomain = (email) => {
  const d = String(email || '').toLowerCase().split('@')[1]?.trim();
  return d && !GENERIC_DOMAINS.has(d) ? d.replace(/^www\./, '') : '';
};

/** Claves que identifican a la empresa: dominio del correo y nombre normalizado. */
export const companyKeys = (lead) => {
  const keys = [];
  const domain = emailDomain(lead?.email);
  if (domain) keys.push(`d:${domain}`);
  const name = normalizeCompanyName(lead?.company);
  if (name) keys.push(`n:${name}`);
  return keys;
};

// Copia preferida: la del catálogo oficial ("lead-real-..."), luego la guardada en Mi Cartera
const rank = (lead) => (String(lead?.id || '').startsWith('lead-real-') ? 2 : 0) + (lead?.isFavorite ? 1 : 0);

/** Quita empresas repetidas, conservando la mejor copia y el orden de la lista. */
export function dedupeLeads(leads) {
  const keyToIndex = new Map();
  const result = [];
  (leads || []).forEach((lead) => {
    if (!lead) return;
    const keys = companyKeys(lead);
    const existing = keys.map((k) => keyToIndex.get(k)).find((i) => i !== undefined);
    if (existing === undefined) {
      const i = result.push(lead) - 1;
      keys.forEach((k) => keyToIndex.set(k, i));
      return;
    }
    if (rank(lead) > rank(result[existing])) result[existing] = lead;
    keys.forEach((k) => keyToIndex.set(k, existing));
  });
  return result;
}
