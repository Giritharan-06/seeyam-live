import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
export const FPS = 30,
  DURATION = 1800;
const orange = "#ff9558",
  mint = "#82e2be",
  cream = "#fff1df",
  muted = "#c8bdb2";
const ease = (n: number) => 1 - (1 - Math.min(1, Math.max(0, n))) ** 3;
type Scene = { t: number };
function Label({
  x = 0,
  y = 0,
  size = 32,
  color = cream,
  children,
  bold = false,
}: {
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  children: React.ReactNode;
  bold?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontWeight={bold ? 750 : 450}
      fontSize={size}
    >
      {children}
    </text>
  );
}
function Panel({
  x,
  y,
  w,
  h,
  title,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height={h}
        rx="24"
        fill="#191c1d"
        stroke="#595049"
        strokeWidth="2"
      />
      <Label x={38} y={58} color={orange} size={26} bold>
        {title}
      </Label>
      {children}
    </g>
  );
}
function Heading({ title, copy }: { title: string; copy: string }) {
  return (
    <>
      <Label x={96} y={218} size={66} bold>
        {title}
      </Label>
      <Label x={100} y={280} size={32} color={muted}>
        {copy}
      </Label>
    </>
  );
}
function Chart({
  x,
  y,
  w,
  h,
  t,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
}) {
  const values = [0.12, 0.21, 0.19, 0.43, 0.37, 0.65, 0.56, 0.77, 0.71, 0.98],
    p = ease(t / 3);
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 0.5, 1].map((r) => (
        <path
          key={r}
          d={`M0 ${r * h}h${w}`}
          stroke="#4b4945"
          strokeDasharray="5 9"
        />
      ))}
      {values.map((v, i) => (
        <rect
          key={i}
          x={(w * i) / 10}
          y={h * (1 - v * p)}
          width={w / 18}
          height={h * v * p}
          rx="4"
          fill="#945434"
        />
      ))}
      <path
        d={values
          .map((v, i) => (i ? "L" : "M") + (w * i) / 9 + " " + h * (1 - v))
          .join(" ")}
        stroke={mint}
        fill="none"
        strokeWidth="6"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - p}
      />
    </g>
  );
}
function Intro({ t }: Scene) {
  return (
    <g
      textAnchor="middle"
      transform={`translate(960 530) scale(${0.9 + 0.13 * ease(t / 4)})`}
    >
      <Label y={-140} color={orange} size={42} bold>
        S E E Y A M
      </Label>
      <Label size={94} bold>
        THE FUTURE IS DIGITAL
      </Label>
      <g opacity={ease((t - 1.2) / 1.4)}>
        <Label y={112} size={76} color={orange} bold>
          MASTER DIGITAL MARKETING
        </Label>
      </g>
    </g>
  );
}
function Search({ t }: Scene) {
  const rank = ease((t - 3.5) / 1.5);
  return (
    <>
      <Heading
        title="Search Engine Optimization"
        copy="Learn Keyword Research, On-Page SEO, Technical SEO & Organic Growth Strategies."
      />
      <Panel x={96} y={350} w={972} h={535} title="SEARCH EXPLORER">
        <rect x="36" y="90" width="900" height="65" rx="32" fill="#343737" />
        <Label x={64} y={133}>
          {"digital marketing course in Chennai".slice(0, Math.floor(t * 16))}
        </Label>
        {[
          "Compare learning formats",
          "Search marketing resources",
          "Digital Marketing at SEEYAM",
        ].map((v, i) => (
          <g
            key={v}
            opacity={ease((t - 0.8 - i * 0.3) / 0.7)}
            transform={`translate(48 ${218 + i * 94 + (i === 2 ? -188 : 94) * rank})`}
          >
            <Label bold color={i === 2 ? mint : cream}>
              {v}
            </Label>
            <rect
              y="18"
              width={450 + i * 64}
              height="9"
              rx="4"
              fill="#555953"
            />
          </g>
        ))}
      </Panel>
      <Panel x={1100} y={350} w={720} h={535} title="KEYWORD ANALYTICS">
        <Label x={38} y={130}>
          Organic traffic
        </Label>
        <Chart x={42} y={186} w={625} h={245} t={t - 2} />
        <Label x={38} y={480} size={25} color={muted}>
          Illustrative search trend
        </Label>
      </Panel>
    </>
  );
}
function Ads({ t }: Scene) {
  return (
    <>
      <Heading
        title="Google Ads & Performance Marketing"
        copy="Create, Manage and Optimize Data-Driven Advertising Campaigns."
      />
      <Panel x={96} y={350} w={672} h={535} title="CAMPAIGN BUILDER">
        {[
          "Objective · Course enquiries",
          "Audience · Chennai",
          "Budget · Daily limit",
          "Creative · Search ad",
        ].map((v, i) => (
          <g
            key={v}
            opacity={ease((t - i * 0.6) / 0.6)}
            transform={`translate(${38 + 60 * (1 - ease((t - i * 0.6) / 0.6))} ${108 + 94 * i})`}
          >
            <rect width="586" height="68" rx="13" fill="#303333" />
            <Label x={20} y={44}>
              {v}
            </Label>
          </g>
        ))}
      </Panel>
      <Panel x={805} y={350} w={1015} h={535} title="AD PREVIEW">
        <Label x={38} y={129} size={42} bold>
          Learn Digital Marketing at SEEYAM
        </Label>
        <Label x={38} y={185} size={24} color={muted}>
          Illustrative campaign metrics
        </Label>
        {["Impressions", "Clicks", "Conversions"].map((v, i) => (
          <g key={v} transform={`translate(${40 + i * 320} 276)`}>
            <Label size={60} bold>
              {Math.round([5000, 240, 24][i] * ease((t - 2 - i * 0.4) / 3))}
            </Label>
            <Label y={42} size={26}>
              {v}
            </Label>
          </g>
        ))}
        <Chart x={40} y={368} w={910} h={116} t={t - 3} />
      </Panel>
    </>
  );
}
function Social({ t }: Scene) {
  return (
    <>
      <Heading
        title="Social Media Marketing"
        copy="Build Campaigns, Create Engaging Content and Understand Your Audience."
      />
      <Panel x={96} y={350} w={690} h={535} title="CREATIVE STUDIO">
        <svg x={37} y={92} width={617} height={402} viewBox="0 0 617 402">
          <rect width="617" height="402" fill="#a7462c" />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={470 + 64 * Math.sin(t * 0.7 + i)}
              cy={120 + i * 52}
              r={170 - i * 40}
              fill={["#e77645", "#e8a068", "#ffcc99"][i]}
            />
          ))}
          <g transform={`translate(${-160 * (1 - ease(t / 2))} 0)`}>
            <Label x={25} y={230} size={74} bold>
              LEARN
            </Label>
            <Label x={25} y={321} size={74} bold>
              BY DOING.
            </Label>
          </g>
        </svg>
      </Panel>
      <Panel x={820} y={350} w={1000} h={535} title="CONTENT CALENDAR">
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((v, i) => (
          <g key={v} transform={`translate(${36 + i * 187} 135)`}>
            <Label>{v}</Label>
            <g opacity={ease((t - 0.6 - i * 0.5) / 0.7)}>
              <rect
                y="30"
                width="164"
                height="105"
                rx="12"
                fill={i % 2 ? "#36534b" : "#744832"}
              />
              <Label x={10} y={92} size={26}>
                {["Launch", "Reel", "Q&A", "Carousel", "Recap"][i]}
              </Label>
            </g>
          </g>
        ))}
        <Label x={38} y={335} color={mint}>
          Audience engagement · sample
        </Label>
        <Chart x={40} y={376} w={902} h={116} t={t - 3} />
      </Panel>
    </>
  );
}
function Analytics({ t }: Scene) {
  return (
    <>
      <Heading
        title="Analytics & Automation"
        copy="Understand Performance, Measure Results and Optimize Marketing Decisions."
      />
      <Panel x={96} y={338} w={806} h={460} title="CONVERSION FUNNEL">
        {[
          "Website visitors",
          "Engaged audience",
          "Course enquiries",
          "Demo bookings",
        ].map((v, i) => (
          <g key={v} transform={`translate(${38 + i * 35} ${92 + i * 84})`}>
            <rect
              width={(730 - i * 70) * ease((t - i * 0.4) / 1.3)}
              height="65"
              rx="12"
              fill={["#915037", "#78553c", "#4c6552", "#336656"][i]}
            />
            <Label x={23} y={44}>
              {v}
            </Label>
          </g>
        ))}
      </Panel>
      <Panel x={934} y={338} w={886} h={460} title="AUDIENCE PERFORMANCE">
        <Chart x={40} y={115} w={795} h={220} t={t} />
        <Label x={40} y={399} color={mint}>
          Returning visitors
        </Label>
        <Label x={440} y={399} color={orange}>
          New visitors
        </Label>
      </Panel>
      {["Capture enquiry", "Segment audience", "Send follow-up"].map((v, i) => (
        <g
          key={v}
          opacity={ease((t - 3 - i) / 1)}
          transform={`translate(${145 + 580 * i} 903)`}
        >
          <circle r="12" fill={mint} />
          <Label x={32} y={10}>
            {v}
          </Label>
          {i < 2 && (
            <path
              d="M310 0h196"
              stroke={orange}
              strokeWidth="4"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - ease((t - 3.5 - i) / 1)}
            />
          )}
        </g>
      ))}
    </>
  );
}
function Practice({ t }: Scene) {
  return (
    <>
      <Heading
        title="LEARN. PRACTICE. GROW."
        copy="Develop Practical Digital Marketing Skills with SEEYAM."
      />
      <Panel x={96} y={350} w={788} h={530} title="LEARNING WORKSPACE">
        {[
          "Plan a campaign",
          "Audit a landing page",
          "Interpret a marketing report",
        ].map((v, i) => (
          <g key={v} transform={`translate(38 ${145 + i * 127})`}>
            <Label bold>{v}</Label>
            <rect y="30" width="690" height="14" rx="7" fill="#414543" />
            <rect
              y="30"
              width={690 * ease((t - i * 1.6) / 2.4)}
              height="14"
              rx="7"
              fill={i % 2 ? orange : mint}
            />
          </g>
        ))}
      </Panel>
      <Panel
        x={920}
        y={350}
        w={900}
        h={530}
        title="PRACTICAL ASSIGNMENT · SEO AUDIT"
      >
        {[
          "Identify search intent",
          "Review page titles",
          "Check crawl accessibility",
          "Interpret organic traffic",
        ].map((v, i) => (
          <g key={v} transform={`translate(42 ${110 + 90 * i})`}>
            <rect width="46" height="46" rx="10" fill="#34483d" />
            <path
              d="M8 21l11 12 19-24"
              stroke={mint}
              strokeWidth="5"
              fill="none"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - ease((t - 1 - i * 1.2) / 0.7)}
            />
            <Label x={72} y={34}>
              {v}
            </Label>
          </g>
        ))}
      </Panel>
    </>
  );
}
function Finale({ t }: Scene) {
  return (
    <g textAnchor="middle">
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 192 - 100} 1050 Q960 760 960 290`}
          fill="none"
          stroke={i % 2 ? orange : mint}
          strokeWidth="3"
          opacity={0.45 * (1 - ease((t - 2) / 3))}
          pathLength="1"
          strokeDasharray=".5 1"
          strokeDashoffset={0.6 - t * 0.5}
        />
      ))}
      <g opacity={ease(t / 1.3)}>
        <Label x={960} y={340} color={orange} size={65} bold>
          SEEYAM
        </Label>
        <Label x={960} y={488} size={96} bold>
          BUILD YOUR DIGITAL CAREER
        </Label>
        <Label x={960} y={596} size={48}>
          Digital Marketing Training at SEEYAM
        </Label>
      </g>
      <g opacity={ease((t - 1.5) / 1.2)}>
        <rect x="735" y="684" width="450" height="94" rx="47" fill={orange} />
        <Label x={960} y={744} size={40} color="#23190f" bold>
          Explore the Course
        </Label>
        <Label x={960} y={854}>
          seeyam.in
        </Label>
      </g>
    </g>
  );
}
const scenes = [
  [0, 6, Intro],
  [6, 15, Search],
  [15, 24, Ads],
  [24, 33, Social],
  [33, 43, Analytics],
  [43, 52, Practice],
  [52, 60, Finale],
] as const;
function Stage({
  Visual,
  duration,
  last,
}: {
  Visual: React.ComponentType<Scene>;
  duration: number;
  last: boolean;
}) {
  const t = useCurrentFrame() / FPS,
    p = ease(t / 0.6);
  return (
    <AbsoluteFill
      style={{
        opacity: p * (last ? 1 : ease((duration - t) / 0.42)),
        transform: `perspective(1800px) rotateX(${(1 - p) * 4}deg) translateY(${(1 - p) * 40}px) scale(${0.98 + 0.02 * p})`,
      }}
    >
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <Visual t={t} />
      </svg>
    </AbsoluteFill>
  );
}
export function MarketingFilm() {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill
      style={{
        background: "#111314",
        overflow: "hidden",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at ${25 + 20 * Math.sin(t * 0.19)}% 83%,#513021,transparent 62%),radial-gradient(ellipse at 96% 4%,#25403b,transparent 56%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(#ffffff0b 1px,transparent 1px),linear-gradient(90deg,#ffffff0b 1px,transparent 1px)",
          backgroundSize: "80px 80px",
          transform: `perspective(960px) rotateX(58deg) translateY(${180 + t * 4}px) scale(2)`,
        }}
      />
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            position: "absolute",
            left: ((i * 37) % 100) + "%",
            top: ((i * 17 + 100 - t * (0.24 + (i % 3) * 0.14)) % 100) + "%",
            width: 4,
            height: 4,
            borderRadius: "50%",
            background: orange,
            opacity: 0.3,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 98,
          top: 66,
          letterSpacing: 6,
          fontSize: 24,
          color: muted,
        }}
      >
        SEEYAM / DIGITAL MARKETING
      </div>
      {scenes.map(([start, end, Visual]) => (
        <Sequence
          key={start}
          from={start * FPS}
          durationInFrames={(end - start) * FPS}
        >
          <Stage Visual={Visual} duration={end - start} last={end === 60} />
        </Sequence>
      ))}
      <div
        style={{
          position: "absolute",
          left: 100,
          right: 100,
          bottom: 50,
          height: 3,
          background: "#ffffff28",
        }}
      >
        <div
          style={{ width: (t / 60) * 100 + "%", height: 3, background: orange }}
        />
      </div>
    </AbsoluteFill>
  );
}
