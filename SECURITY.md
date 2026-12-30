# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `0.1.x` | Yes |

## Security Model Notes

- **OSC 52 Clipboard:** Redline defaults to `osc52_mode = "write_only"`, allowing terminal programs to write to the clipboard while rejecting OSC 52 clipboard read queries (`?`) so untrusted remote output cannot exfiltrate clipboard contents.
- **No Telemetry or Network Accounts:** Redline does not transmit analytics, crash dumps, or shell contents over the network.
- **Link Activation:** Clickable URLs and file paths require explicit `Ctrl+Click` interaction.

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Please report security issues privately using GitHub Security Advisories (**Security -> Advisories -> Report a vulnerability**) on this repository. Include:

- A clear description of the vulnerability and its potential impact
- Reproduction steps or a minimal escape sequence / proof of concept
- Redline version, OS version, and shell environment

We will acknowledge receipt within 72 hours and work with you on a fix and coordinated disclosure.
