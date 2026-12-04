import { PALETTE } from "@/lib/chart-palette";

// The lavender panel beside the login / sign-up form (design handoff AuthLayout): white chart cards
// drift upward in a loop. Pure CSS animation, decorative only.
const C = PALETTE.map((p) => p.value);

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(6,1,21,0.08)]">
      <p className="text-[13px] font-bold text-[#060115]">{title}</p>
      <svg viewBox="0 0 240 110" className="mt-3 block w-full" aria-hidden>
        {children}
      </svg>
    </div>
  );
}

const CARDS = [
  <Card key="bar" title="월별 방문자">
    {[40, 62, 50, 82, 70, 96].map((h, i) => (
      <rect
        key={i}
        x={12 + i * 38}
        y={104 - h}
        width="24"
        height={h}
        rx="3"
        fill={C[0]}
      />
    ))}
  </Card>,
  <Card key="line" title="분기별 매출">
    <polyline
      points="6,88 50,66 94,74 138,40 182,52 234,18"
      fill="none"
      stroke={C[1]}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {[
      [6, 88],
      [50, 66],
      [94, 74],
      [138, 40],
      [182, 52],
      [234, 18],
    ].map(([x, y]) => (
      <circle
        key={x}
        cx={x}
        cy={y}
        r="4.5"
        fill="#fff"
        stroke={C[1]}
        strokeWidth="3"
      />
    ))}
  </Card>,
  <Card key="pie" title="유입 경로 비율">
    {[
      [0, 40, C[0]],
      [40, 66, C[2]],
      [66, 86, C[4]],
      [86, 100, C[6]],
    ].map(([a, b, color]) => {
      const r = 42;
      const f = (t: number) => [
        120 + r * Math.sin(t * 2 * Math.PI),
        55 - r * Math.cos(t * 2 * Math.PI),
      ];
      const [x1, y1] = f((a as number) / 100);
      const [x2, y2] = f((b as number) / 100);
      return (
        <path
          key={a as number}
          d={`M120,55 L${x1},${y1} A${r},${r} 0 ${(b as number) - (a as number) > 50 ? 1 : 0} 1 ${x2},${y2} Z`}
          fill={color as string}
          stroke="#fff"
          strokeWidth="2"
        />
      );
    })}
  </Card>,
];

export function AuthPanel() {
  return (
    <div className="auth-sky relative h-full overflow-hidden rounded-3xl">
      <div className="marquee-mask absolute inset-0 flex justify-center">
        <div className="marquee-up flex w-[min(300px,60%)] flex-col gap-6">
          {[0, 1].map((n) => (
            <div key={n} className="contents">
              {CARDS}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
