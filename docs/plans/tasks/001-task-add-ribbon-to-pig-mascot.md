# Task: Add Ribbon to Pig Mascot

## Metadata
- **Task ID**: 001
- **Priority**: Normal
- **Assigned To**: Task Agent (Sonnet)
- **Status**: Pending
- **Created**: 2026-01-16

## Dependencies
- None

## Provides
- Updated `/home/noritakasawada/project/20260116-2/src/components/mascot/PigMascot.tsx` with ribbon decoration

## Objective
Add a cute ribbon decoration to the pig mascot's head in the PigMascot component.

## Requirements

### Ribbon Structure (3 Parts)

The ribbon should consist of three mesh parts:

1. **Left Ribbon Part**: Ellipse or sphere
   - Position: around `[-0.35, 0.95, 0.3]` (top-left of head)
   - Color: Pink `#FF69B4`
   - Rotation: `[0, 0, 0.5]` (tilted slightly)
   - Geometry: `sphereGeometry` with args `[0.25, 32, 32]`

2. **Right Ribbon Part**: Ellipse or sphere
   - Position: around `[0.35, 0.95, 0.3]` (top-right of head)
   - Color: Pink `#FF69B4`
   - Rotation: `[0, 0, -0.5]` (tilted symmetrically opposite)
   - Geometry: `sphereGeometry` with args `[0.25, 32, 32]`

3. **Ribbon Center (Knot)**: Small sphere
   - Position: around `[0, 0.95, 0.35]` (top-center of head)
   - Color: Deep Pink `#FF1493`
   - Geometry: `sphereGeometry` with args `[0.12, 32, 32]`

### Implementation Details

- Add the ribbon parts inside the `<group>` element in the `Pig` component
- Place the ribbon code after the existing head and ears meshes (around line 30)
- Use `<meshStandardMaterial>` for all ribbon parts
- Add JSX comments to clearly label each ribbon part

### Reference Implementation

```tsx
{/* リボン左側 */}
<mesh position={[-0.35, 0.95, 0.3]} rotation={[0, 0, 0.5]}>
  <sphereGeometry args={[0.25, 32, 32]} />
  <meshStandardMaterial color="#FF69B4" />
</mesh>

{/* リボン右側 */}
<mesh position={[0.35, 0.95, 0.3]} rotation={[0, 0, -0.5]}>
  <sphereGeometry args={[0.25, 32, 32]} />
  <meshStandardMaterial color="#FF69B4" />
</mesh>

{/* リボン中央（結び目） */}
<mesh position={[0, 0.95, 0.35]}>
  <sphereGeometry args={[0.12, 32, 32]} />
  <meshStandardMaterial color="#FF1493" />
</mesh>
```

## Checklist

- [ ] Read the current PigMascot.tsx file
- [ ] Add ribbon left part mesh to the Pig component group
- [ ] Add ribbon right part mesh to the Pig component group
- [ ] Add ribbon center (knot) mesh to the Pig component group
- [ ] Verify the ribbon is positioned correctly on the pig's head
- [ ] Ensure code formatting and comments are consistent with existing code

## Operation Verification Methods

### Level: L1 (Visual Verification)
- Build and run the application
- Open the page containing the PigMascot component
- Visually confirm that:
  - The ribbon appears on top of the pig's head
  - The ribbon has three visible parts (left, right, center)
  - The ribbon color is pink/deep pink
  - The ribbon positioning looks natural and cute

### Verification Command
```bash
npm run dev
# Then navigate to the page with PigMascot and visually inspect
```

## Success Criteria

1. Three ribbon mesh components are added to the Pig component
2. Ribbon is positioned at the top of the pig's head
3. Ribbon colors match the specification (#FF69B4 and #FF1493)
4. Code is properly formatted with JSX comments
5. Visual appearance is cute and natural
6. No errors or warnings in the console

## Notes

- The ribbon should be added within the existing `<group ref={pigRef}>` element
- Placement should be after the ear meshes (around line 30) and before the eye meshes
- This is a purely visual enhancement with no functional changes
