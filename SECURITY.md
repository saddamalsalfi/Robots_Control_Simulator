# Security and privacy

Use Robots Control Simulator for local experiments. The working-tree [Python helper](geo-serve.py) binds to loopback and serves selected application files. Loopback is not user authentication. Do not expose the helper through a public tunnel. The older v0.1.1 helper serves files by name from its directory, even with listing disabled; keep settings files out of that directory.

**Project settings (Unreleased).** The helper can write a plaintext `.env` in the project root, including when a Maps key is entered during connection. It can also import an older Gemini key at startup. To keep settings elsewhere, set `RCS_SETTINGS_DIR` to a private directory before launching. Git ignore rules do not remove files from manually created archives. Exclude settings, backups and browser profiles from shared copies. [Settings, imports and API behavior](docs/LOCAL-API.md).

- Use a restricted **browser** key for Maps; it is visible to its client. Custom map imports send a bounding box to OpenStreetMap. Google features make requests to Google.
- The helper uses the Gemini key for model discovery, testing and planning. A planning request sends the instruction and scenario constraints to Google. Use the offline planner for private examples.
- Browser tests use temporary local profiles and a remote-debugging port. Do not point them at a personal browser profile.

**Reporting:** contact the project owner via an existing trusted private channel. Use GitHub private vulnerability reporting if it is enabled for this repository. Do not open a public issue containing credentials, precise private locations or identifiable recordings. Send the affected entry point, observed impact and a redacted test case. If a real key was disclosed, revoke or rotate it at the provider and review usage. Supported release versions are not yet defined.
