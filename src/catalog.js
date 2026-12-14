const methods = {
  'Auto fit': 'Compare side-by-side and stacked layouts using the visible logo and measured word. The guides adapt as you type.',
  'Icon left': 'Place the name to the right of the symbol, centered on the visible letter height.',
  'Icon right': 'Use a trailing symbol with a clear gap after the last letter.',
  Stacked: 'Center the symbol above the name. Adjust the gap and letter height independently.',
  'Type only': 'Build a standalone wordmark with a measured text box, cap height, x-height and baseline.',
  'Poster bands': 'A feature band above a row of equal editorial columns.',
  'Facing pages': 'Two mirrored ninths-based frames around a central spine.',
  'Tri-fold': 'A shorter tuck panel and two equal panels. Confirm tuck allowance with your printer.',
  'Z-fold': 'Three equal accordion panels with optional fold clearance.',
  Gatefold: 'Quarter-width side panels fold toward the middle half.',
  Dilatational: 'Set type along a sequence of expanding circular arcs.',
  Transitional: 'Repeated flowing cubic baselines for expressive text.',
  'Oblique lattice': 'Two independently angled line families with equal spacing.',
  'Vanishing type': 'Compress line separation toward one side for a perspective headline.',
  Modular: 'Columns × rows, with independent gaps. For square cells use the smaller available pitch after subtracting gaps. Clear weights for equal squares.',
  Columns: 'Widths follow positive weights divided by their sum after subtracting gutters. Fixed width sets the unit per weight.',
  Rows: 'Subtract (row count − 1) vertical gaps and divide the rest equally, or set a fixed height.',
  Hierarchical: 'Flexible layout. A percentage of the usable width becomes one feature block. The remainder is divided into equal rows.',
  Baseline: 'Line i lies at offset + i × spacing. An interval selects major lines.',
  Manuscript: 'One text frame follows the inset area. Disable clipping to show both halves of its stroke.',
  'Golden columns': 'Successive column weights increase by φ = (1 + √5) / 2. Large counts create very narrow columns.',
  'Fibonacci columns': 'Weights start at 1, 1 and continue with the sum of the last two. Use small counts.',
  Compound: 'Overlay a second division of the width on the column grid. Rows controls this second count.',
  'Page canon': 'Nine-part page variant. A 6/9 × 6/9 text area starts one ninth in from the top and left. Set margins to zero to use the page itself.',
  Axial: 'Flexible layout. Crossbars are centered at regular distances on a rotated axis. Drag its origin.',
  Diagonal: 'Rotate parallel lines about the origin. Spacing is measured perpendicular to the lines. A gutter makes paired guides.',
  'Diagonal mesh': 'Intersect two diagonal families at 90°. Spacing and paired gutters apply to both.',
  Radial: 'Divide a sweep into equal angular intervals and project rays from the origin. Use 90° for a quadrant.',
  Polar: 'Combine radial divisions with circular arcs. Radius defaults to half the shorter side.',
  Rings: 'Arc radii increase linearly or by powers of φ over the radial span. Set a partial sweep for open arcs.',
  Thirds: 'Split both axes at 1/3 and 2/3. Intersections suggest subject placement.',
  Fifths: 'Draw a line every fifth of each dimension, excluding edges.',
  Phi: 'Golden ratio grid. Place guides at 1/φ and 1 − 1/φ on each axis.',
  'Golden spiral': 'Radius varies as φ^(−2θ/π) relative to its start. The path samples 96 points per quarter turn. Cover crops a proportional rectangle.',
  'Golden triangle': 'One diagonal and the perpendicular projections of the two opposite corners. Flip for the other direction.',
  Cross: 'Centered horizontal and vertical lines create equal quadrants.',
  Diagonals: 'Connect opposite corners in both directions.',
  'Diagonal method': 'A 45° line from each corner extends by the shorter side along both axes.',
  Rabatment: 'Make a square at each end using the shorter side. On a square the guides coincide with the edges.',
  Baroque: 'Connect bottom left to top right.',
  Sinister: 'Connect top left to bottom right.',
  Armature: 'Cross both diagonals and project perpendiculars from each corner onto the opposite diagonal.',
  Square: 'Equal horizontal and vertical pixel pitches. The last cells may be cropped.',
  Isometric: 'Three equidistant families at 30°, 90° and 150°.',
  Triangular: 'Equidistant lines at 0°, 60° and 120° form equilateral triangles.',
  Diamond: 'Two equally spaced families at ±45°.',
  Hexagonal: 'Flat-top regular hexagons of side s. Centers advance by 1.5s across and √3s down with alternate columns staggered.',
  Polygon: 'Regular polygon with vertices spaced by 360° / sides on one circle.',
  'Vesica piscis': 'Two circles with center separation equal to their radius. The radius is min(width / 3, height / 2).',
  'Golden circles': 'Divide each successive radius by φ.',
  'Fibonacci circles': 'Divide the largest radius by 1, 2, 3, 5, 8 and subsequent Fibonacci numbers.',
  'Circle lattice': 'A square lattice with circles of diameter equal to the spacing.',
  Bilateral: 'Vertical mirror axis at the chosen horizontal percentage. Rotate for other orientations.',
  'Type metrics': 'Cap, x-height and descender offsets are percentages of the baseline pitch. These are manual guides, independent of font metrics.',
  '4 point': 'A square lattice with 4 px spacing. Points here refer to UI spacing units.',
  '8 point': 'A square lattice with 8 px spacing. Points here refer to UI spacing units.',
  Pixel: 'One line per pixel boundary. Zoom above 400% to see individual lines. At native PNG resolution the pitch is a single pixel and produces an even tint. Use SVG to preserve the lines.',
  Icon: 'Divide the shorter side into 12 units and overlay centered circles at 100% and 75% of the inscribed radius.',
  Perspective: 'Connect one vanishing point to equal subdivisions of the upper and lower edges.',
  'Two points': 'Two vanishing points lie one width either side of the origin. Connect to subdivisions on the top and bottom.',
  'Three points': 'Add a third point one height above the origin. This is a fan construction, not a calibrated projection.',
  Trim: 'Inset the bleed frame by the spacing to get the trim box. Set zero margins to align bleed to the canvas.'
};
for (let [n, r] of Object.entries({
  'Root 2': '√2',
  'Root 3': '√3',
  'Root 5': '√5',
  'Double square': '2',
  'Golden rectangle': 'φ',
  'Silver rectangle': '1 + √2'
})) methods[n] = 'Fit a centered ' + r + ' to 1 rectangle along the long side. ' + methods.Armature;
Object.assign(methods, {
  Cartesian: 'Choose the origin and pitch. The primary axes pass through the origin, and secondary parallel guides repeat at multiples of the pitch.',
  '14-line harmonic': 'Two corner diagonals, eight lines from corners to opposite edge midpoints and four joining adjacent midpoints. Useful for examining alignment in paintings.',
  'Fibonacci spiral': 'Tile consecutive Fibonacci squares from largest to smallest. Connect true quarter circles with matching tangents. This finite construction approximates a golden spiral.',
  'Swiss modules': 'Swiss-style layout with columns and rows. Optional baselines restart inside each row.',
  Responsive: 'A fluid column example with four columns below 600 live pixels, eight below 1000, and twelve above. These are configurable layout conventions, not device standards.',
  'Margin & gutter': 'Outline the live rectangle and place equal tracks separated by the chosen gutter.',
  'Diagonal hierarchy': 'Build an editable block layout and rotate about its center. Clipping trims the corners. Reduce the angle for more usable space.',
  'Letterform': 'Construct a manual type line box with baseline at 80% of the height, metric guides and equal horizontal divisions.',
  Optical: 'Place overshoot guides beyond cap, x-height and baseline. Set optical compensation in pixels to suit the font.',
  'YouTube safe': 'Fit the 2048 × 1152 reference frame and center the 1235 × 338 text and logo area. Use 2560 × 1440 and zero margins for a channel banner.',
  Axonometric: 'Verticals with two families of oblique lines. Adjust the two angles independently.',
  'Flower of life': 'Hexagonal shells of equal circles with center pitch equal to radius. A decorative compass construction.',
  Rosette: 'Rotate circles of half the outer radius around their shared point. Angular pitch is 360° divided by petal count.',
  'Custom geometry': 'Local pixel coordinates, separated by semicolons. 1,x,y,x2,y2 for lines, 2,x,y,width,height for rectangles and 3,x,y,radius,0 for circles.',
  'Manual guides': 'Enter comma-separated offsets in local pixels or drag a handle. Snap to edges, centers, and intersections with other visible grid axes. Hold Alt for free movement.'
});
const sources = {
  Wordmark: ['Brand lockups', 'https://my.clevelandclinic.org/onbrand/guidelines/design/using-our-logo'],
  Editorial: ['IBM grid', 'https://www.ibm.com/design/language/2x-grid/'],
  '14-line harmonic': ['Karen Halbert · Harmonic armature', 'https://karenhalbert.com/pdf_artdetails.cfm?id=1501'],
  'Fibonacci spiral': ['Mathematics · Fibonacci construction', 'https://www.mdpi.com/2227-7390/12/2/201'],
  'YouTube safe': ['YouTube Help · Banner dimensions', 'https://support.google.com/youtube/answer/10456525'],
  Layout: ['IBM Design Language · Grid', 'https://www.ibm.com/design/language/2x-grid/'],
  Composition: ['MathWorld · Golden rectangle', 'https://mathworld.wolfram.com/GoldenRectangle.html'],
  Geometry: ['MathWorld · Regular polygon', 'https://mathworld.wolfram.com/RegularPolygon.html'],
  Alternative: ['MathWorld · Polar coordinates', 'https://mathworld.wolfram.com/PolarCoordinates.html'],
  Typography: ['IBM Design Language · Grid', 'https://www.ibm.com/design/language/2x-grid/'],
  Symmetry: ['MathWorld · Rectangle', 'https://mathworld.wolfram.com/Rectangle.html'],
  Specialized: ['MathWorld · Geometry', 'https://mathworld.wolfram.com/Geometry.html']
};

function variants(n) {
  if (/Polar|Rings|Radial/.test(n)) return [['Centered', {
    x: 50,
    y: 50,
    sweep: 360
  }], ['Corner', {
    x: 0,
    y: 0,
    start: 0,
    sweep: 90
  }], ['Off-center', {
    x: 35,
    y: 60,
    sweep: 360
  }], ['Half circle', {
    x: 50,
    y: 85,
    start: 180,
    sweep: 180
  }]];
  if (n === 'Axial') return [['Vertical', {
    angle: 90,
    x: 50
  }], ['Horizontal', {
    angle: 0,
    y: 50
  }], ['Offset diagonal', {
    angle: 35,
    x: 32
  }]];
  if (n === 'Hierarchical' || n === 'Diagonal hierarchy') return ['Feature', 'Cover', 'Blank'].map(base => [base, {
    base
  }]);
  if (n === 'Columns' || n === 'Modular') return [['Equal', {
    cols: 4,
    ratios: ''
  }], ['Asymmetric', {
    cols: 3,
    ratios: '2,1,1',
    square: false
  }], ['Twelve columns', {
    cols: 12,
    ratios: ''
  }]];
  if (n.includes('Diagonal') && ['Diagonal', 'Diagonal mesh'].includes(n)) return [['Parallel bands', {
    angle: 35,
    gap: 12
  }], ['Single lines', {
    angle: 45,
    gap: 0
  }], ['Reverse', {
    angle: -30,
    gap: 10
  }]];
  return [['Original', {
    rotation: 0,
    flipX: false,
    flipY: false
  }], ['Mirror', {
    flipX: true
  }], ['Turn 90°', {
    rotation: 90
  }], ['Invert vertically', {
    flipY: true
  }]];
}
const shortcuts = {
  'golden ratio': 'Phi',
  'van de graaf': 'Page canon',
  'tschichold': 'Page canon',
  'diagonal column': 'Diagonal',
  'diagonal modular': 'Diagonal mesh',
  'perpendicular': 'Diagonal mesh',
  'offset axial': 'Axial',
  'corner radial': 'Radial',
  'off-center radial': 'Radial',
  'partial radial': 'Radial',
  'centered radial': 'Radial',
  'concentric circle': 'Rings',
  'dynamic symmetry': 'Armature',
  '14-line armature': '14-line harmonic',
  'harmonic armature': '14-line harmonic',
  'diamond grid': 'Diamond',
  'diagonal hierarchical': 'Diagonal hierarchy',
  'typography baseline': 'Baseline',
  'x height': 'Type metrics',
  'optical alignment': 'Optical',
  'construction grid': 'Custom geometry',
  'circular construction': 'Circle lattice',
  'center cross': 'Cross',
  'quadrant grid': 'Cross',
  'centered radial': 'Radial',
  'golden ratio circle': 'Golden circles',
  'golden ratio column': 'Golden columns',
  'fibonacci circle': 'Fibonacci circles',
  'fibonacci column': 'Fibonacci columns',
  'margin and gutter': 'Margin & gutter',
  'platform safe': 'YouTube safe',
  'print bleed': 'Trim',
  'one-point': 'Perspective',
  'two-point': 'Two points',
  'three-point': 'Three points',
  '14 line': '14-line harmonic',
  'root 4': 'Double square',
  'rotational symmetry': 'Radial',
  'rectangular': 'Modular',
  'ascender': 'Type metrics',
  'descender': 'Type metrics',
  'cap height': 'Type metrics',
  'x-height': 'Type metrics',
  'sacred geometry': 'Flower of life',
  'bleed': 'Trim',
  'reciprocal': 'Armature',
  'cross diagonal': 'Diagonals',
  'centered symmetry': 'Cross',
  'asymmetric': 'Columns',
  'spiral fibonacci': 'Fibonacci spiral'
};

function aliases(name) {
  return Object.keys(shortcuts).filter(k => shortcuts[k] === name).join(' ');
}
export { methods, sources, variants, aliases };
