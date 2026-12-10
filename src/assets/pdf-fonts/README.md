# Local PDF fonts

Noto Sans Regular and Bold, SIL Open Font License 1.1 (`OFL.txt`).
Source: https://github.com/notofonts/noto-fonts/tree/main/hinted/ttf/NotoSans
Downloaded 2026-12-10, without modification. These bundled fonts are fetched only
from the app's own origin on first PDF export and embedded as subsets in the PDF.
They cover Latin (including all five app languages), Greek and Cyrillic. Other
scripts and emoji are not universally covered: unsupported characters stop the
export with a visible message instead of silently becoming missing glyphs.

Renderer APIs: https://pdf-lib.js.org/docs/api/classes/pdfdocument and
https://pdf-lib.js.org/docs/api/classes/pdfpage (consulted 2026-12-10).

SHA-256 of the vendored upstream files:

- NotoSans-Regular.ttf: b85c38ecea8a7cfb39c24e395a4007474fa5a4fc864f6ee33309eb4948d232d5
- NotoSans-Bold.ttf: c976e4b1b99edc88775377fcc21692ca4bfa46b6d6ca6522bfda505b28ff9d6a
