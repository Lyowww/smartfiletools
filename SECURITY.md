# Security notes (workspace)

See "Security (this slice)" in UNIVERSAL_WORKSPACE_ARCHITECTURE.md. Summary: files never leave the browser in this slice; content sniffing; sanitised names; script-less sandboxed HTML editing; capped ZIP listing without extraction; noindex.
Open: server-side authorization and signed URLs (required before cloud sync), rate limits, malware scanning, SVG sanitisation for image editing, decompression-bomb limits for archive extraction, CSV formula-injection escaping on export.
