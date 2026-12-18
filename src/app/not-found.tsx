import flight from "@/components/flight/Flight.module.scss";
import styles from "@/components/flight/projects/Projects.module.scss";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import "@/components/flight/font.css";

export default function NotFound() {
  return (
    <main className={`${flight.flight} ${styles.lost}`}>
      <span>404</span>
      <h1>Off course</h1>
      <p>There’s no page at this address.</p>
      <Link className={flight.action} href="/">
        <FiArrowLeft aria-hidden />
        Fly home
      </Link>
    </main>
  );
}
