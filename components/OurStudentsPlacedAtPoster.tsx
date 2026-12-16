import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./IndustryShowcase.module.css";

const artwork = { width: 1763, height: 892 };

// Crop windows are in pixels on the existing company collage.
type Company = {
  name: string;
  crop: [x: number, y: number, width: number, height: number];
  rotate?: -90 | 90;
  clip?: string;
};

const companies: Company[] = [
  { name: "Cognizant", crop: [68, 100, 775, 172], clip: "polygon(0 0, 100% 0, 100% 100%, 27% 100%, 27% 91%, 0 91%)" },
  { name: "TCS", crop: [890, 77, 301, 190] },
  { name: "Microsoft", crop: [958, 365, 671, 151] },
  { name: "Amazon", crop: [155, 549, 443, 145] },
  { name: "IBM", crop: [394, 325, 437, 171] },
  { name: "Infosys", crop: [204, 701, 419, 163] },
  { name: "Wipro", crop: [723, 659, 295, 212], clip: "polygon(19% 0, 100% 0, 100% 100%, 0 100%, 0 18%, 19% 18%)" },
  { name: "Zoho", crop: [1030, 585, 580, 207] },
  { name: "Capgemini", crop: [833, 260, 108, 397], rotate: 90, clip: "polygon(0 0, 52% 0, 52% 2%, 100% 2%, 100% 100%, 0 100%)" },
  { name: "Tech Mahindra", crop: [1203, 15, 115, 334], rotate: 90 },
  { name: "HCL", crop: [1331, 276, 411, 70] },
  { name: "L&T Infotech", crop: [1331, 120, 411, 129] },
  { name: "Redington", crop: [18, 257, 145, 543], rotate: -90, clip: "polygon(0 0, 100% 0, 100% 20%, 96% 20%, 96% 53%, 100% 53%, 100% 100%, 0 100%)" },
  { name: "Adrenalin", crop: [1648, 389, 91, 435], rotate: -90 },
  { name: "Facebook", crop: [618, 532, 158, 162] },
  { name: "Apple", crop: [160, 295, 208, 237] },
];

function CompanyLogo({ name, crop, rotate, clip }: Company) {
  const [x, y, width, height] = crop;
  const logoRatio = rotate ? height / width : width / height;
  const style = {
    "--logo-ratio": logoRatio,
    "--crop-width": rotate ? `${100 / logoRatio}%` : "100%",
    "--crop-height": rotate ? `${100 * logoRatio}%` : "100%",
    "--crop-turn": `${rotate ?? 0}deg`,
    "--art-width": `${artwork.width / width * 100}%`,
    "--art-height": `${artwork.height / height * 100}%`,
    "--art-x": `${x / (artwork.width - width) * 100}%`,
    "--art-y": `${y / (artwork.height - height) * 100}%`,
  } as CSSProperties;

  return (
    <li className={styles.cell}>
      <span className="sr-only">{name}</span>
      <span className={styles.logo} aria-hidden="true" style={style}>
        <span className={styles.crop} style={{ clipPath: clip }} />
      </span>
    </li>
  );
}

export default function OurStudentsPlacedAtPoster() {
  return (
    <section id="wider-industry" className={styles.section} aria-labelledby="industry-heading">
      <div className={`premiere-container ${styles.panel}`}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Explore the wider industry</p>
          <h2 id="industry-heading">Where skills <span>can take you.</span></h2>
          <p>Discover the companies shaping technology, analytics and business.</p>
          <Link className={styles.link} href="/placements">
            Explore placement support <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </header>

        <ul className={styles.logos} aria-label="Companies across the industry" role="list">
          {companies.map(company => <CompanyLogo key={company.name} {...company} />)}
        </ul>
      </div>
    </section>
  );
}
