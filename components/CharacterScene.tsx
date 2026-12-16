import { BookOpen, ChartNoAxesColumnIncreasing, Compass, FileText, GraduationCap, Headphones, MessageCircle, Search } from "lucide-react";
import styles from "./CharacterScene.module.css";

const scenes = {
  courses: { image: "course-guide", icons: [Compass, ChartNoAxesColumnIncreasing, Search, GraduationCap] },
  resources: { image: "learning-assistant", icons: [BookOpen, FileText] },
  contact: { image: "admissions-counselor", icons: [Headphones, MessageCircle] },
};

export default function CharacterScene({ variant, className = "" }: { variant: keyof typeof scenes; className?: string }) {
  const { image, icons } = scenes[variant];
  return <div className={`${styles.scene} ${styles[variant]} ${className}`}>
    <div className={styles.orbit} />
    <img src={`/images/redesign/${image}.webp`} width={500} height={500} alt="" />
    {icons.map((Icon, index) => <span className={styles.element} key={index} aria-hidden="true"><Icon /></span>)}
  </div>;
}
