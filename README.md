# Apartment 3D Walkthrough

Interactive first-person walkthrough of the apartment floor plan
(13.15 m × 9.30 m, 3 bedrooms, dressing room, 2 bathrooms, kitchen, living
room, 3 balconies, 3.00 m ceilings).

**Stack:** React 18 · Vite · TypeScript (strict) · Three.js · React Three Fiber ·
Drei · React Three Rapier · Tailwind CSS

## Run

```bash
npm install
npm run dev        # http://localhost:5173
```

`npm run build` type-checks and creates a production build in `dist/`;
`npm run preview` serves it. Everything (textures, HDR environment, fonts) is
generated in code, so the app needs no network access at runtime.

## Open on a phone or tablet

The app works on phones (touch controls, layout for small screens, light
graphics preset). With the phone on the **same Wi-Fi** as the computer:

```bash
npm run dev:mobile      # Windows PowerShell: npm.cmd run dev:mobile
```

Open the `Network:` address it prints (e.g. `http://192.168.1.25:5173`) on the
phone. If Windows Firewall asks, choose *Allow access*. Landscape gives the
widest view.

**Touch controls:** left thumb – a joystick appears where you touch, push to
walk · right thumb – drag to look around · tap the mini-map to jump to a
room · ⚙ opens the control panel.

## Publish on GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the app on every push to
`main`. One-time setup: create the repository on GitHub, then
**Settings → Pages → Build and deployment → Source: GitHub Actions**, and push.
The site appears at `https://<user-name>.github.io/<repository-name>/` and
works on phones. On a free GitHub plan the repository (and so the site) must
be public.

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` / `↑` `↓` | Walk (physical key positions – works on Arabic layouts) |
| Mouse | Look around (click the screen to capture the mouse, `Esc` to release) |
| `←` `→` or `Q` `E` | Turn without the mouse |
| `Shift` / `Space` | Run / jump |
| `N` | Day / night |
| `G` | Graphics quality: Low → Medium → High |
| `F` · `L` · `M` · `O` | Furniture · room labels · measurements · ambient occlusion |
| `H` | Hide doors near me (open door leaves vanish when you walk up to them) |
| `X` | Sit down on the nearest sofa / chair (when the prompt shows) · X or any movement stands up |
| `J` | Real 3D furniture on / off |
| `T` | Next furniture design style |
| `C` | Furniture sizes in cm (footprint outline + L × D × H label) |
| `K` | Appliances & kitchen fronts in cm (fridge, freezer, oven, hob, dishwasher, microwave, hood, sink, TVs, every cabinet door / drawer) |
| `R` | Reset camera to the entrance |
| `[` `]` | Slower / faster |
| Click on the mini-map | Jump to that room |

## Project structure

```
apartment-3d/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json / tsconfig.node.json
├── tailwind.config.js / postcss.config.js
└── src/
    ├── main.tsx                     React entry point
    ├── App.tsx                      Layout, HUD layers, keyboard shortcuts
    ├── index.css                    Tailwind layers + UI component classes
    ├── data/
    │   ├── types.ts                 Rect, RoomDef, WallDef, OpeningDef …
    │   ├── plan.ts                  ★ Room rectangles, walls, openings, spawn point
    │   ├── furnitureLayout.ts       ★ Furniture footprints (placement + collisions)
    │   ├── furnitureForms.ts        Furniture shapes per design style
    │   ├── detailDims.ts            Appliance + kitchen-front sizes
    │   └── seats.ts                 Places you can sit down
    ├── lib/
    │   ├── wallBuilder.ts           Splits wall runs into solids, lintels, sills, colliders
    │   ├── textures.ts              Procedural marble / wood / tile / fabric textures
    │   └── materials.ts             Shared PBR material library
    ├── data/realModels.ts           Real 3D models per design style
    ├── store/useStore.ts            Zustand store (mode, toggles, speed, teleport)
    ├── store/touchInput.ts          Live joystick / look input from touch
    ├── lib/device.ts                Touch-device detection
    ├── hooks/useKeyboard.ts         Layout-independent key tracking
    └── components/
        ├── scene/
        │   ├── Scene.tsx            Canvas, renderer, camera, physics world
        │   ├── Lighting.tsx         HDR environment, sun/moon, ceiling lights
        │   ├── Exterior.tsx         Sky, stars, host building, city blocks
        │   ├── Effects.tsx          N8AO ambient occlusion + ACES tone mapping
        │   ├── Player.tsx           Capsule body, WASD, PointerLockControls
        │   ├── StaticMerge.tsx      Merges static meshes per material (performance)
        │   └── ShadowUpdater.tsx    Re-renders shadows only when the scene changes
        ├── apartment/
        │   ├── Apartment.tsx        Assembles rooms, walls, colliders, overlays
        │   ├── Room.tsx             Floor, ceiling, cove, down-light trims
        │   ├── Wall.tsx             Solid wall pieces + parapet handrails
        │   ├── Door.tsx             Frames, open leaves, entrance door
        │   ├── Window.tsx           Windows and balcony sliding doors
        │   ├── Overlays.tsx         Room labels + measurement overlay
        │   └── TextLabel.tsx        Canvas-texture billboard (Arabic-safe)
        ├── furniture/
        │   ├── primitives.tsx       B / C / Cone / Blob + Chair, Wardrobe, Plant …
        │   ├── StyledPieces.tsx     Sofa, coffee table, bed, nightstand, dining set per style
        │   ├── RealFurniture.tsx    Loads + fits the real glTF models
        │   ├── Curtains.tsx         Drapery, sheers, Roman + roller blinds
        │   ├── Furniture.tsx        All rooms together (+ corridor)
        │   ├── LivingRoom.tsx       L-sofa, TV wall, dining, entrance
        │   ├── Bedrooms.tsx         Master, bedroom 2, bedroom 3, dressing room
        │   ├── Kitchen.tsx          Cabinets, appliances, breakfast bar
        │   ├── Bathrooms.tsx        Vanity, WC, shower for both bathrooms
        │   └── Balconies.tsx        Outdoor seating + planting
        └── ui/
            ├── TouchControls.tsx    Phone joystick + drag-to-look
            ├── ControlPanel.tsx     Floating panel (day/night, toggles, speed, reset)
            ├── MiniMap.tsx          Live top-down map
            └── Hud.tsx              Room card, crosshair, start overlay
```

## Coordinate system

Metres. Origin = outer north-west corner of the dressing room (top-left of the
plan). `+X` = east (right on the plan), `+Z` = south (down on the plan), `+Y` = up.

**Mirroring.** The 3D apartment is built as a mirror image (left↔right) of the
drawing, so that walking in through the entrance door every room is on your
left and the entrance door sits at the left end of its wall. All data stays
in drawing ("plan") coordinates; `MIRROR_X` in `src/data/plan.ts` switches
the mirror on or off, and `toWorldX` / `toWorldRect` convert plan → world.
The tables below are in plan coordinates.

### Room coordinates (clear interior, `[x1, z1] → [x2, z2]`)

| Room | Plan label | From | To | Size |
| --- | --- | --- | --- | --- |
| Living room | معيشة | 8.95, 1.60 | 12.95, 7.95 | 4.00 × 6.35 |
| Corridor | – | 4.10, 3.35 | 8.95, 4.35 | 1.00 wide |
| Kitchen | مطبخ | 5.95, 1.35 | 8.85, 3.25 | 2.90 × 1.90 |
| Bathroom 1 | حمام 1 | 4.10, 1.35 | 5.85, 3.25 | 1.75 × 1.90 |
| Bathroom 2 | حمام 2 | 2.40, 0.20 | 4.75, 1.50 | 2.35 × 1.30 |
| Dressing room | تبديل ملابس | 0.10, 0.10 | 2.30, 1.50 | 2.20 × 1.40 |
| Bedroom 3 (master suite) | غرفة 3 | 0.10, 1.60 | 4.00, 4.35 | 3.90 × 2.75 |
| Room 1 (TV lounge) | غرفة 1 | 5.35, 4.45 | 8.85, 9.05 | 3.50 × 4.60 |
| Bedroom 2 | غرفة 2 | 1.75, 4.45 | 5.25, 8.20 | 3.50 × 3.75 |
| Balcony 1 | بلكونة 1 | 8.95, 8.05 | 12.95, 9.20 | 4.00 × 1.15 |
| Balcony 2 (strip) | بلكونة 2 | 0.75, 8.30 | 5.25, 9.20 | 4.50 × 0.90 |
| Balcony 2 (leg) | | 0.75, 7.50 | 1.65, 8.30 | 0.90 wide, 1.70 overall |
| Balcony 3 | بلكونة 3 | 0.10, 4.45 | 1.65, 5.45 | 1.55 × 1.00 |

Walls, doors, windows and sliders are listed with comments in
`src/data/plan.ts`; furniture footprints in `src/data/furnitureLayout.ts`.

### Camera

Perspective, 70° FOV, eye height 1.62 m. Spawn (plan coordinates):
`x 12.32, z 2.00`, just inside the entrance door, looking into the apartment;
because of the mirroring, all rooms are on your left.


## Furniture design styles

Five modern styles, chosen in the control panel (or `T`); the choice is
remembered in the browser. A style changes both the **colours** (upholstery,
accent fabrics, woods, lacquers, metal, wall paint, parquet — `src/lib/styles.ts`)
and the **shapes** of the main pieces — sofas, armchairs, corner sofa, coffee
tables, dining table and chairs, beds and nightstands
(`src/data/furnitureForms.ts` + `src/components/furniture/StyledPieces.tsx`).
Footprints stay identical, so walkways and collisions are the same in every
style.

| Style | Character |
| --- | --- |
| Warm Modern · مودرن دافئ | solid sofas on recessed plinths, upholstered panel headboard, marble-block table, pedestal dining · walnut, greige, brass |
| Scandinavian Light · سكندنافي فاتح | slim sofas on tapered wood legs, slatted wooden bed, round oak table, spindle chairs · birch, soft greys, black metal |
| Dark Luxury · فخم داكن | channel-tufted backs, rolled arms, tall wingback headboard, marble drums, high-back chairs on gold legs · ebony, charcoal velvet, gold |
| Japandi · جاباندي | low sofas on wood platforms, floor-level platform bed, low slatted table, trestle dining · ash, linen, olive, terracotta |
| Contemporary Grey · معاصر رمادي | modular block sofas on metal sleds, floating bed with LED glow, glass tables, cantilever chairs · greys, navy, chrome |

## Furniture sizes

"Furniture sizes (cm)" (or `C`) outlines the footprint of every piece listed
in `src/data/furnitureLayout.ts` and labels it `length × depth × height cm`
with its Arabic name.

## Real 3D furniture

With **Real 3D furniture** on (default, key `J`), the living-room sofa and
armchairs, two plants and a pouf in the TV room are photoreal glTF models
instead of modelled pieces, matched to each design style:

| Style | Sofa | Armchairs |
| --- | --- | --- |
| Warm Modern | wood-frame leather sofa with patterned cushions | mango velvet lounge chair |
| Scandinavian Light | grey velvet curved sofa | mango velvet lounge chair |
| Dark Luxury | navy velvet curved sofa | purple-gold damask chair |
| Japandi | champagne velvet curved sofa | mango velvet lounge chair |
| Contemporary Grey | black velvet curved sofa | peacock velvet lounge chair |

The models (`public/models/*.glb`, 7.3 MB in total; one style loads about
2–3 MB) come from the Khronos glTF Sample Assets — Wayfair product models by
Eric Chadwick, CC BY 4.0 / CC0 — see `public/models/CREDITS.md`. Each model is
fitted into the same footprint as the piece it replaces, so collisions and
the size overlay stay correct. `tools/build-models.mjs` regenerates the files
(bakes the colour variants, WebP textures, meshopt compression; needs
`npm i -D @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp`).

## Curtains & blinds

`src/components/furniture/Curtains.tsx`: every balcony door and bedroom
window has a metal rod with finials, a sheer voile over the glass and
pleated side drapes in the current style's curtain fabric (the walk-through
half of each sliding door stays clear). The TV-room window, above the corner
sofa, has sill-length drapes; the kitchen window a Roman blind over the
sink; the two bathroom windows roller blinds.

## Sitting

Walk up to a sofa, armchair, corner sofa, dining or desk chair, the master
bed bench or a balcony chair: a prompt "اجلس على …" appears (on phones it is
a button). Press **X** to sit — the camera moves to seated eye height on the
seat and faces the way the seat faces; you can still look around. **X** or
any movement stands you up. Seats are listed in `src/data/seats.ts`.

## Realism

All furniture is built with rounded geometry (`SoftEdges` in
`src/components/furniture/primitives.tsx`): upholstery gets pillowy radii of
up to 4.5 cm, wood, lacquer, stone and metal a 2–8 mm eased edge. Walls and
floors stay crisp. A frame is about 170 k triangles in ~80 draw calls.

## Appliances & kitchen fronts

"Appliances & kitchen fronts (cm)" (or `K`) outlines in orange and labels:
appliances as width × depth × height (washing machine 60 × 60 × 85 under the
vanity in bathroom 1, fridge 66 × 66 × 185, deep freezer
58 × 66 × 185, built-in oven 60 × 55 × 62, dishwasher 60 × 57 × 84, built-in
microwave 56 × 40 × 46, hood 60 × 35 × 128 incl. chimney), the hob and sink as
width × depth, TV screens as width × height, and every kitchen door / drawer
front as width × height of one front. Data: `src/data/detailDims.ts`.

## Room uses

- **Living room:** classic "انتريه" sitting set (3-seat sofa, two armchairs,
  coffee table, side tables) facing the TV wall; 6-seat dining near the kitchen.
- **Room 1 (the room with the window):** TV lounge — corner sofa ("ركنة") along
  the west wall and under the window, 64" TV (1.42 × 0.80 m) on the east wall.
- **Bedroom 3 = master suite:** the dressing room and bathroom 2 open off it.
  Queen bed with its headboard on the wall facing the room's door, 55" TV on
  the door wall opposite the bed. A king bed does not fit: the 2.75 m room
  needs ≥ 0.55 m walkways on both sides to reach the dressing room, the
  bathroom and the balcony.
- **Bedroom 2:** queen bed, wardrobe, study desk.
- **Bathroom 1:** washing machine (60 × 60 × 85) under the vanity counter,
  vessel basin on top, walk-in shower, wall-hung WC.
- **Kitchen (no table):** refrigerator + upright deep freezer side by side on
  the wall on your right as you enter. North wall: closed blind corner behind
  the fridge, sink with two doors under the window, three drawers, built-in
  oven with a gas hob above and a flush hood; open shelves above the corner
  next to the fridge (a hinged door there could not open). East wall: counter
  return with the dishwasher and a tall column with the built-in microwave.
  Every door, drawer and appliance door has room to open.
- Scale was taken from the printed overall dimensions (≈ 103 px/m). Room sizes
  use the printed clear dimensions; partitions are 0.10 m, the east wall 0.20 m
  and the entrance wall 0.30 m, which closes exactly on 13.15 m and 9.30 m.
- The printed dimensions of balcony 2 do not close exactly (4.45 m strip vs.
  the 3.50 m room + 0.90 m leg + wall); the strip is modelled 5 cm longer.
- Door positions and swing directions follow the arcs on the plan. Window sill
  heights and door heights (2.10 m) are assumptions – the plan does not give them.
- The hatched box north of the kitchen is treated as a light well: the kitchen
  and both bathroom windows open onto it.

## Changing things

- **Move a wall / door:** edit `WALLS` in `src/data/plan.ts`. Geometry,
  collisions and the mini-map all regenerate from it.
- **Move furniture:** edit the coordinates in the room component and the
  matching footprint in `furnitureLayout.ts` (collision box).
- **Finishes:** colours and roughness live in `src/lib/materials.ts`.
- **Performance:** if walking stutters, set *Graphics quality* to **Low** (`G`)
  and keep ambient occlusion off. Presets live in `QUALITY` in
  `src/store/useStore.ts`.

## Performance design

- `StaticMerge` bakes the ~1,100 modelled pieces into one mesh per material,
  which takes a frame from ~1,170 draw calls to ~100.
- `ShadowUpdater` renders shadow maps only when something changes (day/night,
  furniture, quality) instead of every frame.
- By day there are no interior point lights (sun + sky only). At night they
  are added on Medium/High; on Low a single warm fill light replaces them.
- Quality presets: Low (0.75× resolution, 1024 px sun shadows), Medium
  (1×, 2048 px, default), High (up to 1.75×, 4096 px, shadowed night lights).
- Ambient occlusion is off by default (`O` to switch it on).
