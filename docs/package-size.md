# Smaller Android downloads

Local release-build measurements on 2026-12-02:

| APK | Size |
| --- | ---: |
| Previous local universal | 117.8 MiB |
| New ARM64 | 25.9 MiB |
| New ARMv7 | 24.2 MiB |
| New x86 | 25.3 MiB |
| New x86_64 | 25.6 MiB |
| New universal | 50.0 MiB |

Each split was inspected for its intended ABI and compressed native libraries.
All five outputs passed `apksigner verify` and shared the same package,
version and signing identity. These are local builds, not published releases;
device acceptance remains pending.

`plugins/with-small-apks.js` persists release R8 code shrinking, resource
shrinking and native-library compression across Expo prebuilds. Compression
trades some installed space for smaller downloads; model weights remain
user-downloaded, not APK contents.

The release workflow opts into ABI splits with `-Pseedworks.splitApks=true`.
It keeps `banana-<version>.apk` as the universal compatibility fallback and adds
`banana-<version>-<abi>.apk` for `arm64-v8a`, `armeabi-v7a`, `x86` and `x86_64`.
ARM64 is appropriate for most modern phones. Normal development builds do not
enable splits. Package identity, version code and signing are unchanged.

The updater uses Android's supported-ABI order, selecting only a matching
release filename and official URL, then falling back to the universal or
historical `Banana.apk`. Debug or incompatible builds are never fallbacks.
The universal APK is the first configured artifact. `ordered_assets = true`
uploads serially so older clients that select the first APK remain compatible;
new releases stay drafts until uploads finish.

Before distribution, verify release startup, SQLite, notifications,
dictation/Whisper and update installation on real devices, including
upgrade/data preservation and universal fallback. Automated tests do not prove
these device paths. Never clear or uninstall existing app/emulator data.
