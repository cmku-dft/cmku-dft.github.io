# Crystal Lab

3D viewer for the crystal structures of 01420472 Materials Science II: metals (week 4) and ceramics and carbon (week 5).
Live: https://cmku-dft.github.io/tools/crystal-lab/

Runs entirely in the browser. No build step, no server, and no outside downloads: three.js and the font are in `vendor/`.

Link straight to a structure with its id after `#`, and choose the language with `?lang=en` or `?lang=th`:
`.../tools/crystal-lab/?lang=en#CaF2`

Ids: BCC (α-Fe), FCC (γ-Fe), Al, HCP (Mg), NaCl, CsCl, ZnS, CaF2, K2O, BaTiO3, MgAl2O4, SiO4, SiO2, diamond, graphite, graphene, C60, CNT

For the FCC metals, "Show holes" marks the octahedral and tetrahedral holes and counts them per cell. Add `holes=oct`, `holes=tet` or `holes=oct,tet` to a link to open with them shown:
`.../tools/crystal-lab/?holes=tet#FCC`

## Opening your own files

"Open a crystal file" (or drag and drop) reads CIF, POSCAR/CONTCAR and XYZ, including extended XYZ with a lattice. Files are read in the browser and never uploaded; they are gone when the page is closed. Limit: 4000 atoms per cell.
Bonds are guessed from covalent radii and can be changed in the panel on the right. CIF symmetry comes from the operations listed in the file.

## Files

| File | Contents |
|---|---|
| `structures.js` | All crystal data (lattice constants, atom positions, colours, radii, texts) and the geometry code |
| `importer.js`, `elements.js` | Reading files, guessing bonds, element colours and radii |
| `app.js` | 3D drawing, mouse and touch, panels, Thai/English interface text |
| `style.css`, `index.html` | Layout |
| `vendor/` | three.js 0.170 (MIT), Bai Jamjuree font (OFL) |

To add a compound, copy an entry in `STRUCTURES` in `structures.js`. `pairs` sets the longest distance counted as a neighbour, in angstrom.

## Data

Lattice constants come from the papers cited in each entry (most via the Crystallography Open Database).
Ionic radii are the CN 6 values of Callister & Rethwisch, 9th ed., Table 12.3.
Idealized entries say so on the page: cristobalite O positions, spinel without Mg–Al exchange, and the SiO4, graphene, C60 and nanotube models.

Preview locally: `python3 -m http.server` in the repository root, then open `/tools/crystal-lab/`.
