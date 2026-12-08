/** Public API limits. The docs pages, the endpoints and the MCP server all read these numbers. */
export const API_LIMITS = {
  perMinute: 20,
  perDay: 500,
  /** Whole REST or MCP request body. Vercel rejects function bodies above 4.5 MB. */
  maxRequestBytes: 4 * 1024 * 1024,
  /** Result file of a REST call. */
  maxResultBytes: 4 * 1024 * 1024,
  /** Result file of an MCP call: base64 makes it a third larger on the wire. */
  maxMcpResultBytes: 3 * 1024 * 1024,
  maxSplitParts: 100,
  maxTextPages: 300,
  maxTextChars: 500_000,
  maxCvChars: 60_000,
  /** New keys one network address may create per day. */
  keysPerAddressPerDay: 3,
} as const;
