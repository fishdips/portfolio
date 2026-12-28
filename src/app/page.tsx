import { Certificates } from "@/components/Certificates";
import { Contact } from "@/components/Contact";
import { Opening } from "@/components/Opening";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";

export default function Home() {
  return (
    <>
      <Opening />
      <Projects />
      <Skills />
      <Certificates />
      <Contact />
    </>
  );
}
