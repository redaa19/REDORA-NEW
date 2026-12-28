# Third-Party Licenses & Content Attribution

REDORA is an independent original application integrating properly attributed open data and open-source components.

## Nova Island Quran Radio Manifest (GPL-3.0)
- **Repository**: [NOVA-TECH-KIT/nova-island](https://github.com/NOVA-TECH-KIT/nova-island)
- **Exact Source File**: [`nova-next/plugins/quran-radio/manifest.json`](https://github.com/NOVA-TECH-KIT/nova-island/blob/main/nova-next/plugins/quran-radio/manifest.json) (version `1.1.0`)
- **License**: GNU General Public License Version 3.0 (**GPL-3.0**) — verbatim license text included in `/LICENSES/GPL-3.0.txt`.
- **What is used**: Only the station/reciter catalog metadata (`src/data/novaQuranRadioCatalog.json`, containing 178 entries: 2 Quran radio stations, 129 reciter entries with unique IDs, Arabic names, Riwayah metadata, live stream URLs, and Surah lists, plus 47 thematic radio channels). Each entry is enriched with HTTP probe verification metadata (`liveAvailable`, `liveStatus`, `serverAvailable`, `serverStatus`, `sharedSurahServerWith`, and `sameNameVariantIds`).
- **What is NOT copied**: No Nova Island branding, logos, visual assets, desktop runtime code, or UI components were copied. The player, layout, and desktop shell are REDORA's independent implementation.
- **Compliance note**: Because the adapted manifest data file is licensed under GPL-3.0, any redistribution of that catalog data (or derivative works incorporating GPL-3.0 material) must preserve attribution, provide access to the source under compatible GPL-3.0 terms, and include `/LICENSES/GPL-3.0.txt`.

## Verified Quran Text & Audio Hosts
- **AlQuran Cloud API (`api.alquran.cloud`)**: Provides verified Uthmani Quran script (`quran-uthmani`) and English translation (`en.sahih`) over public HTTPS.
- **MP3Quran.net CDN (`cdn.mp3quran.net`)**: Hosts the Surah-by-Surah MP3 recitations referenced in the catalog. Users stream on demand; audio files are not bundled in the repository.
- **Qurango.net (`backup.qurango.net`) & Radiojar (`stream.radiojar.com`)**: Host the live Quran radio streams (`cairo`, `saudi`, individual reciter radios, and thematic broadcasts). Note: `translation-quran-korean` returned HTTP 401 during verification and is honestly flagged unavailable.
- **Mushaf Page Policy**: No AI-generated Quran page images, fake reciter portraits, or fabricated metadata are used.

## Fonts (Google Fonts / SIL OFL)
- `IBM Plex Sans Arabic`, `Cairo`, `Tajawal`, `Noto Sans Arabic`, `Amiri`, `Aref Ruqaa`, `Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono` — all licensed under the SIL Open Font License (OFL).

## Open-Source Libraries
- React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide Icons, date-fns, `@supabase/supabase-js`, Tauri v2 (MIT / Apache-2.0).
