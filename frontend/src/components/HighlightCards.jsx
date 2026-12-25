import {
  ArrowRightIcon,
  BriefcaseIcon,
  GraduationCapIcon,
  LaptopIcon,
  TrophyIcon,
} from './Icons';
import '../styles/cards.css';

export function HighlightCards({
  education = [],
  skills = [],
  certifications = [],
  projects = [],
  onOpenSection,
}) {
  const firstEdu = education[0];
  const skillNames = skills.slice(0, 3).map((s) => s.name);
  const certNames = certifications.slice(0, 2).map((c) => c.title);
  const publishedProjects = projects.filter((p) => p.featured !== false);
  const projectNames = publishedProjects.slice(0, 2).map((p) => p.title);

  const cards = [
    {
      id: 'education',
      title: 'Education',
      line1: firstEdu?.degree || 'B.Tech CSE (AI & ML)',
      line2: firstEdu?.institution
        ? `from ${firstEdu.institution}`
        : 'Bansal Institute of Science and Technology',
      Icon: GraduationCapIcon,
    },
    {
      id: 'skills',
      title: 'Skills',
      line1: skillNames.length > 0 ? skillNames.join(', ') : 'No skills added yet',
      line2: skills.length > 3 ? 'and more' : 'Technical Toolkit',
      Icon: LaptopIcon,
    },
    {
      id: 'certifications',
      title: 'Certifications',
      line1: certNames.length > 0 ? certNames.join(', ') : 'No certifications yet',
      line2: certifications.length > 2 ? 'Workshops & Achievements' : 'Verified Credentials',
      Icon: TrophyIcon,
    },
    {
      id: 'projects',
      title: 'Projects',
      line1: projectNames[0] || 'No completed projects',
      line2: projectNames[0] ? (projectNames[1] || 'View details') : 'published yet',
      Icon: BriefcaseIcon,
    },
  ];

  return (
    <section className="cards-section" aria-label="Portfolio highlights">
      <div className="cards-section__inner">
        <div className="cards-grid">
          {cards.map(({ id, title, line1, line2, Icon }) => (
            <button
              key={id}
              type="button"
              className="summary-card"
              onClick={() => onOpenSection(id)}
            >
              <span className="summary-card__icon-wrap" aria-hidden="true">
                <Icon />
              </span>

              <span className="summary-card__body">
                <span className="summary-card__title">{title}</span>
                <span className="summary-card__desc">
                  {line1}
                  <br />
                  {line2}
                </span>
              </span>

              <span className="summary-card__arrow" aria-hidden="true">
                <ArrowRightIcon />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
