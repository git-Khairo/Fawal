# Product photography

Drop files in this folder and they replace the placeholder plates automatically.
No code change and no rebuild of any component is needed.

**Naming**: use exactly the file name in the first column plus an extension.
`webp` is preferred, then `avif`, `jpg`, `jpeg`, `png`. For example
`tying-wire.webp`.

**Shooting notes**: the site is a dark theme. Photographs sit best on it when the
background is dark and the light comes from one side, the same way every surface
on the site is lit. Avoid white studio backdrops; they punch a bright hole in the
page. Shoot at least 1600px on the long edge.

Anything not supplied keeps showing a brushed metal plate, which is a deliberate
blank rather than a broken image, so the site can ship before the photography is
finished. A missing gallery slide (anything after a product's cover) is simply
left out of that product's gallery until its file arrives.

Files ending in `-cutout` are generated from the photograph of the same name
by `npm run cutouts` (background removed, for the home page product lines).
Do not edit them; replace the original photograph and re-run that command.

Gallery slides are listed in `content/product-gallery.ts`. Slides marked as AI
illustrations show a note on the product page asking the buyer to confirm the
finish and specifications; replace them with real photographs when possible and
set `generated` to `false`.

| File name | Supplied | Where it appears | Aspect ratio | Notes |
| --- | --- | --- | --- | --- |
| `factory` | yes | Home, the plant section | 16:9 landscape, at least 2000px wide | Wide shot of the Douma plant floor. Type is laid over the top, so keep the upper third uncluttered. |
| `cat-binding-wire` | yes | Home, Stationery binding tile | 16:9 landscape | Something that reads as stationery binding at a glance. |
| `cat-fencing-mesh` | yes | Home, Fencing and protection tile | 16:9 landscape | Something that reads as fencing and protection at a glance. |
| `cat-steel-bar` | yes | Home, Construction and building tile | 16:9 landscape | Something that reads as construction and building at a glance. |
| `tying-wire` | yes | Product page and grid, Tying wire (cover) | 4:3 landscape | Coils of tying wire |
| `tying-wire-detail` | yes | Product page gallery, Tying wire, slide 2 | 4:3 landscape | Close view of dark annealed tying wire (AI illustration) |
| `tying-wire-alternate` | yes | Product page gallery, Tying wire, slide 3 | 4:3 landscape | Tying wire securing intersecting reinforcing bars (AI illustration) |
| `coated-wire` | yes | Product page and grid, Coated wire (cover) | 4:3 landscape | Spool of coated wire |
| `coated-wire-overview` | yes | Product page gallery, Coated wire, slide 2 | 4:3 landscape | Spool of polymer-coated wire (AI illustration) |
| `coated-wire-detail` | yes | Product page gallery, Coated wire, slide 3 | 4:3 landscape | Cut end showing the steel core and protective polymer coat (AI illustration) |
| `coated-wire-alternate` | yes | Product page gallery, Coated wire, slide 4 | 4:3 landscape | Coated wire formed into loose loops (AI illustration) |
| `barbed-wire` | yes | Product page and grid, Barbed wire (cover) | 4:3 landscape | Coil of twisted barbed wire |
| `barbed-wire-detail` | yes | Product page gallery, Barbed wire, slide 2 | 4:3 landscape | Twisted strands and regularly spaced wire barbs (AI illustration) |
| `barbed-wire-alternate` | yes | Product page gallery, Barbed wire, slide 3 | 4:3 landscape | Barbed wire coil viewed from above (AI illustration) |
| `spiral-wire` | yes | Product page and grid, Spiral binding wire (cover) | 4:3 landscape | Continuous spiral binding wire |
| `spiral-wire-detail` | yes | Product page gallery, Spiral binding wire, slide 2 | 4:3 landscape | Detail of a continuous single-wire binding spiral (AI illustration) |
| `spiral-wire-alternate` | yes | Product page gallery, Spiral binding wire, slide 3 | 4:3 landscape | Spiral wire binding a plain notebook (AI illustration) |
| `loop-wire` | yes | Product page and grid, Single loop wire (cover) | 4:3 landscape | Single loop binding wire |
| `loop-wire-detail` | **no** | Product page gallery, Single loop wire, slide 2 | 4:3 landscape | Close view of single wire loops for notebook binding (AI illustration) |
| `loop-wire-alternate` | yes | Product page gallery, Single loop wire, slide 3 | 4:3 landscape | Notebook with single-wire loop binding (AI illustration) |
| `double-loop-wire-overview` | yes | Product page and grid, Double loop wire (cover) | 4:3 landscape | Twin-loop notebook binding elements (AI illustration) |
| `double-loop-wire-detail` | yes | Product page gallery, Double loop wire, slide 2 | 4:3 landscape | Paired wire loops along a notebook spine (AI illustration) |
| `double-loop-wire-alternate` | yes | Product page gallery, Double loop wire, slide 3 | 4:3 landscape | Twin-loop bound notebook opened flat (AI illustration) |
| `garden-mesh` | yes | Product page and grid, Garden and sports mesh (cover) | 4:3 landscape | Roll of chain-link fencing mesh |
| `garden-mesh-overview` | yes | Product page gallery, Garden and sports mesh, slide 2 | 4:3 landscape | Roll of diamond-weave chain-link fencing (AI illustration) |
| `garden-mesh-detail` | yes | Product page gallery, Garden and sports mesh, slide 3 | 4:3 landscape | Interwoven zigzag wires forming chain-link diamonds (AI illustration) |
| `garden-mesh-alternate` | yes | Product page gallery, Garden and sports mesh, slide 4 | 4:3 landscape | Chain-link fencing panel on a simple frame (AI illustration) |
| `square-mesh` | yes | Product page and grid, Square protective mesh (cover) | 4:3 landscape | Square aperture protective mesh |
| `square-mesh-detail` | yes | Product page gallery, Square protective mesh, slide 2 | 4:3 landscape | Square welded mesh intersections (AI illustration) |
| `square-mesh-alternate` | **no** | Product page gallery, Square protective mesh, slide 3 | 4:3 landscape | Square protective mesh sheets stacked on a work surface (AI illustration) |
| `metal-bar` | yes | Product page and grid, Metal bar (cover) | 4:3 landscape | Bundle of solid round metal bars |
| `metal-bar-detail` | yes | Product page gallery, Metal bar, slide 2 | 4:3 landscape | Solid round steel bar ends and surface detail (AI illustration) |
| `metal-bar-alternate` | **no** | Product page gallery, Metal bar, slide 3 | 4:3 landscape | Solid square and round steel bars (AI illustration) |
| `metal-pipe` | yes | Product page and grid, Metal pipe (cover) | 4:3 landscape | Bundle of hollow round metal pipes |
| `metal-pipe-detail` | **no** | Product page gallery, Metal pipe, slide 2 | 4:3 landscape | Hollow pipe ends showing wall thickness (AI illustration) |
| `metal-pipe-alternate` | **no** | Product page gallery, Metal pipe, slide 3 | 4:3 landscape | Round, square and rectangular hollow metal sections (AI illustration) |
| `expanded-metal` | yes | Product page and grid, Expanded metal (baklava) (cover) | 4:3 landscape | Expanded metal with diamond apertures |
| `expanded-metal-detail` | **no** | Product page gallery, Expanded metal (baklava), slide 2 | 4:3 landscape | Integral bonds and strands in slit-and-stretched metal sheet (AI illustration) |
| `expanded-metal-alternate` | **no** | Product page gallery, Expanded metal (baklava), slide 3 | 4:3 landscape | Raised and flattened expanded-metal sheets (AI illustration) |

Total: 39 images, 7 still missing.
