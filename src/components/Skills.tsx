import { otherSkills, projects, skills } from "@/content/profile";
import { AreaResults } from "./bench/Results";
import { Mark } from "./bench/Mark";

const short: Record<string, string> = { "gym-management": "Gym", "kape-kanto": "Kapé Kanto" };

/** What testers call a coverage table: which project proves which skill. */
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="wrap py-[clamp(4rem,9vw,8rem)]">
      <h2 id="skills-title" className="display h-section" data-box="heading">
        Skills, and where I used them
      </h2>
      <AreaResults area="skills" className="mt-8" />

      <table className="skills mt-10" data-box="table">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Skill</span>
            </th>
            {projects.map((p) => (
              <th key={p.slug} scope="col">
                <a href={`#${p.slug}`}>{short[p.slug] ?? p.name}</a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {skills.map((skill) => (
            <tr key={skill.name}>
              <th scope="row">{skill.name}</th>
              {projects.map((p) => (
                <td key={p.slug} data-used={skill.in.includes(p.slug)}>
                  {skill.in.includes(p.slug) && (
                    <span data-skill-project={p.slug} className="skill-tick">
                      <Mark pass />
                      <span className="skill-project">{short[p.slug] ?? p.name}</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mt-14 text-2xl font-extrabold">Also learned, without a project here yet</h3>
      <dl className="mt-5 grid gap-x-12 gap-y-4 md:grid-cols-2">
        {otherSkills.map((group) => (
          <div key={group.label} className="border-t-2 border-ink pt-3">
            <dt className="font-bold">{group.label}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
