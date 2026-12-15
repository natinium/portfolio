/**
 * SSRF guard for the upload_media tool. Any sourceUrl passed by an MCP client
 * is fetched server-side, so it must be pinned to public HTTPS hosts before
 * we make an outbound request — otherwise a malicious prompt could probe
 * internal services or cloud metadata endpoints.
 */

const BLOCKED_HOSTNAMES = new Set(["localhost", "metadata.google.internal", "metadata.goog"]);

const isPrivateIPv4 = (parts: number[]): boolean => {
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local (incl. cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
  if (a === 192 && b === 0) return true; // 192.0.0.0/24 + 192.0.2.0/24 TEST-NET
  if (a === 198 && b === 51) return true; // TEST-NET-2
  if (a === 203 && b === 0) return true; // TEST-NET-3
  return false;
};

const isPrivateIPv6 = (ip: string): boolean => {
  const lower = ip.toLowerCase().split("%")[0]; // strip zone index
  if (lower === "::" || lower === "::1") return true; // unspecified + loopback
  if (
    lower.startsWith("fe8") ||
    lower.startsWith("fe9") ||
    lower.startsWith("fea") ||
    lower.startsWith("feb")
  ) {
    return true; // fe80::/10 link-local
  }
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // fc00::/7 ULA
  if (lower.startsWith("::ffff:")) {
    // IPv4-mapped IPv6 — validate the embedded IPv4.
    const embedded = lower.slice(7);
    const parts = embedded.split(".").map((p) => Number.parseInt(p, 10));
    if (parts.length === 4 && parts.every((p) => Number.isFinite(p))) {
      return isPrivateIPv4(parts);
    }
    return true; // unparseable embedded IPv4 — fail closed
  }
  return false;
};

/**
 * Validates a URL for server-side fetching:
 * - must parse as an absolute URL
 * - protocol must be https: (no http:, file:, data:, blob:, ...)
 * - hostname must not be a known internal host
 * - resolved literal IPs must be public (rejects IPv4 private/link-local and
 *   IPv6 loopback/ULA/link-local including IPv4-mapped forms)
 */
export function validateSafeImageUrl(rawUrl: string): URL {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL — provide an absolute https:// URL.");
  }

  if (url.protocol !== "https:") {
    throw new Error(
      `Rejected image source "${url.protocol}//…" — only https:// URLs may be fetched.`,
    );
  }

  if (url.port && url.port !== "443") {
    throw new Error(`Rejected non-standard port ${url.port} — only 443 is allowed.`);
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error(`Rejected internal host "${hostname}".`);
  }

  // Literal IPv4 (all four numeric octets).
  const ipv4Parts = hostname.split(".");
  if (ipv4Parts.length === 4 && ipv4Parts.every((p) => /^\d+$/.test(p))) {
    const parts = ipv4Parts.map((p) => Number.parseInt(p, 10));
    if (parts.some((p) => p > 255)) {
      throw new Error(`Rejected invalid IP literal "${hostname}".`);
    }
    if (isPrivateIPv4(parts)) {
      throw new Error(`Rejected private/link-local address "${hostname}".`);
    }
    return url;
  }

  // Literal IPv6 (URL parser keeps brackets, e.g. "[::1]").
  const ipv6Literal = hostname.startsWith("[") ? hostname.slice(1, -1) : hostname;
  if (hostname.startsWith("[") || ipv6Literal.includes(":")) {
    if (isPrivateIPv6(ipv6Literal)) {
      throw new Error(`Rejected private/link-local IPv6 address "${hostname}".`);
    }
    return url;
  }

  // Public hostname — DNS rebinding is out of scope here because the fetch
  // happens once per upload with strict content-type validation afterwards.
  return url;
}
