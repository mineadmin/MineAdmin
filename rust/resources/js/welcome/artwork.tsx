import { useId, type CSSProperties } from 'react';

type Point = [number, number];

/** The dark sand grays from Laravel's palette, darkest first. */
const GRAYS = [
    '#111110',
    '#191918',
    '#222221',
    '#2a2a28',
    '#31312e',
    '#3b3a37',
    '#494844',
    '#62605b',
    '#6f6d66',
    '#7c7b74',
    '#b5b3ad',
    '#eeeeec',
] as const;

const WIDTH = 400;
const HEIGHT = 216;

const OXYGEN = { top: GRAYS[11], front: GRAYS[10], side: GRAYS[8] };

const LATTICE = { left: 71, top: 72, step: 48, rowStep: 44, columns: 6, rows: 3 };

/** How far the lattice's back layer sits from its front: right and up. */
const LATTICE_DEPTH: Point = [18, -14];

/** How long the oxidation takes to spread one atom further from the top-left corner. */
const SPREAD_MS = 110;

const ATOMS = [true, false].flatMap((isBack) =>
    Array.from({ length: LATTICE.columns * LATTICE.rows }, (_, index) => {
        const column = index % LATTICE.columns;
        const row = Math.floor(index / LATTICE.columns);
        const [dx, dy] = isBack ? LATTICE_DEPTH : [0, 0];

        return {
            isBack,
            column,
            row,
            x: LATTICE.left + column * LATTICE.step + dx,
            y: LATTICE.top + row * LATTICE.rowStep + dy,
            wave: column + row + (isBack ? 1 : 0),
        };
    }),
);

const BONDS = ATOMS.flatMap((atom) => {
    const neighbours = ATOMS.filter(
        (other) =>
            other.isBack === atom.isBack &&
            ((other.column === atom.column + 1 && other.row === atom.row) ||
                (other.row === atom.row + 1 && other.column === atom.column)),
    );
    const behind = atom.isBack
        ? []
        : ATOMS.filter((other) => other.isBack && other.column === atom.column && other.row === atom.row);

    return [...neighbours, ...behind].map((other) => ({ from: atom, to: other }));
});

const OXYGEN_ATOMS = Array.from({ length: (LATTICE.columns - 1) * (LATTICE.rows - 1) }, (_, index) => {
    const column = index % (LATTICE.columns - 1);
    const row = Math.floor(index / (LATTICE.columns - 1));
    const x = LATTICE.left + (column + 0.5) * LATTICE.step;
    const y = LATTICE.top + (row + 0.5) * LATTICE.rowStep;

    return { column, x, y, from: [x < WIDTH / 2 ? -140 : 140, row === 0 ? -60 : 60] as Point, wave: column + row };
});

const CUBE_DEPTH: Point = [0.45, -0.35];

function cubeFaces(x: number, y: number, side: number) {
    const half = side / 2;
    const [dx, dy] = [CUBE_DEPTH[0] * side, CUBE_DEPTH[1] * side];
    const left = x - half;
    const right = x + half;
    const top = y - half;
    const bottom = y + half;
    const toPoints = (...corners: Point[]) => corners.map(([cx, cy]) => `${cx},${cy}`).join(' ');

    return {
        ridge: toPoints([left, top], [right, top], [right + dx, top + dy]),
        front: toPoints([left, top], [right, top], [right, bottom], [left, bottom]),
        top: toPoints([left, top], [left + dx, top + dy], [right + dx, top + dy], [right, top]),
        side: toPoints([right, top], [right + dx, top + dy], [right + dx, bottom + dy], [right, bottom]),
    };
}

function Cube({
    x,
    y,
    side,
    fills,
    highlight,
}: {
    x: number;
    y: number;
    side: number;
    fills: { top: string; front: string; side: string };
    highlight?: string;
}) {
    const faces = cubeFaces(x, y, side);

    return (
        <>
            <polygon points={faces.side} fill={fills.side} />
            <polygon points={faces.top} fill={fills.top} />
            <polygon points={faces.front} fill={fills.front} />
            {highlight && (
                <polyline
                    points={faces.ridge}
                    fill="none"
                    stroke={highlight}
                    strokeOpacity={0.5}
                    strokeWidth={0.75}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />
            )}
        </>
    );
}

function Grain({ id, amount = 0.6 }: { id: string; amount?: number }) {
    return (
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="2"
                stitchTiles="stitch"
                result="turbulence"
            />
            <feColorMatrix
                in="turbulence"
                type="matrix"
                values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"
                result="noise"
            />
            <feComposite
                in="SourceGraphic"
                in2="noise"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3={amount}
                k4={-amount / 2}
                result="speckled"
            />
            <feComposite in="speckled" in2="SourceGraphic" operator="in" />
        </filter>
    );
}

function CardNoise({ id }: { id: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden mix-blend-overlay"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            style={{ opacity: 0.75 }}
        >
            <defs>
                <filter id={id}>
                    <feTurbulence type="turbulence" baseFrequency={1} numOctaves="1" stitchTiles="stitch" />
                    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.8 0" />
                </filter>
            </defs>
            <rect width="100%" height="100%" filter={`url(#${id})`} />
        </svg>
    );
}

/**
 * Laravel Rust's hero artwork: a lattice of iron atoms, shaded charcoal cubes joined by thin bonds, floating on a dark
 * field. On hover oxygen drifts in from the edges and locks into the lattice, and from the top-left corner outward each
 * iron cube it reaches oxidizes: it swells slightly, darkens, and turns dull.
 */
export function RustArtwork() {
    const id = useId();
    const grain = `${id}-face-grain`;
    const noise = `${id}-noise`;

    return (
        <div className="absolute inset-0 bg-[#232321]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_52%_46%,rgba(255,255,248,0.08)_0%,rgba(0,0,0,0.28)_100%)]" />
            <CardNoise id={noise} />
            <svg
                aria-hidden
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 size-full overflow-visible"
            >
                <defs>
                    <Grain id={grain} amount={0.6} />
                    <linearGradient id={`${id}-iron`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor={GRAYS[8]} />
                        <stop offset="1" stopColor={GRAYS[4]} />
                    </linearGradient>
                    <linearGradient id={`${id}-oxide`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor={GRAYS[4]} />
                        <stop offset="1" stopColor={GRAYS[1]} />
                    </linearGradient>
                </defs>
                <g>
                    {BONDS.map(({ from, to }, index) => (
                        <line
                            key={index}
                            x1={from.x}
                            y1={from.y}
                            x2={to.x}
                            y2={to.y}
                            stroke={from.isBack ? GRAYS[4] : GRAYS[6]}
                            strokeWidth={1.25}
                        />
                    ))}
                    {ATOMS.map(({ isBack, x, y, wave }, index) => {
                        const side = isBack ? 14 : 18;
                        const delay = { transitionDelay: `${wave * SPREAD_MS + 250}ms` };

                        return (
                            <g key={index} opacity={isBack ? 0.55 : 1}>
                                <g filter={`url(#${grain})`}>
                                    <Cube
                                        x={x}
                                        y={y}
                                        side={side}
                                        fills={{ top: GRAYS[9], front: `url(#${id}-iron)`, side: GRAYS[2] }}
                                        highlight={GRAYS[11]}
                                    />
                                </g>
                                <g
                                    style={delay}
                                    className="origin-center scale-90 opacity-0 transition-[opacity,scale] duration-500 ease-out [transform-box:fill-box] group-hover:scale-110 group-hover:opacity-100 motion-reduce:transition-none"
                                >
                                    <Cube
                                        x={x}
                                        y={y}
                                        side={side}
                                        fills={{ top: GRAYS[5], front: `url(#${id}-oxide)`, side: GRAYS[0] }}
                                    />
                                </g>
                            </g>
                        );
                    })}
                    {OXYGEN_ATOMS.map(({ x, y, from: [fromX, fromY], wave }, index) => (
                        <g
                            key={index}
                            style={
                                {
                                    '--from-x': `${fromX}px`,
                                    '--from-y': `${fromY}px`,
                                    transitionDelay: `${wave * SPREAD_MS}ms`,
                                } as CSSProperties
                            }
                            className="translate-x-(--from-x) translate-y-(--from-y) opacity-0 transition-[translate,opacity] duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
                        >
                            <Cube x={x} y={y} side={7} fills={OXYGEN} />
                        </g>
                    ))}
                </g>
            </svg>
        </div>
    );
}
