import { skills } from "@/content/profile";
import { AreaResults } from "./bench/Results";

/** Just the skills. The selection box reads the list line by line while you scroll. */
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="field field-blue skills" data-box="skills">
      <div className="wrap">
        <h2 id="skills-title" className="display h-section" data-box="heading">
          Skills
        </h2>
        <AreaResults area="skills" className="mt-8" />
        <dl className="skill-list">
          {skills.map((group) => (
            <div key={group.label} className="skill-row" data-stop="" data-stop-gap="0">
              <dt>{group.label}</dt>
              <dd>
                {group.items.map((item) => (
                  <span key={item} className="skill">
                    {/* The display face draws its plus signs too small to read. */}
                    {item.split(/(\++)/).map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part))}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
