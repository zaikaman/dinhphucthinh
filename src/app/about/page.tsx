import { permanentRedirect } from "next/navigation";
import { about } from "@/resources";

export default function About() {
  permanentRedirect(about.path);
}
