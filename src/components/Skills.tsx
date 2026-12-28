import { skills } from "@/content/profile";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="wrap">
        <h2 id="skills-title" className="title">
          Skills
        </h2>
        <dl className="mt-[clamp(2rem,4vw,3.5rem)] border-b border-line">
          {skills.map((group) => (
            <div key={group.label} className="skill-row">
              <dt className="text-soft">{group.label}</dt>
              <dd>
                <ul className="skill-items">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
