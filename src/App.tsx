import React, { useEffect, useState } from 'react';
import Conveyor from './components/Conveyor';
import ProjectArt from './components/ProjectArt';
import StepArt from './components/StepArt';
import photo from './assets/images/harmish-patel.jpg';
import experience from './data/experience.json';
import projectData from './data/projects.json';
import skills from './data/skills.json';
import education from './data/education.json';
import samplePosts from './data/blogs.json';
import { fetchMediumFeed, type BlogPost } from './utils/medium';

type Project = { name: string; description: string; url?: string; art: string; techStack: string[] };
type Job = {
  company: string;
  place: string;
  roles: { title: string; dates: string; bullets: string[] }[];
};

const jobs: Job[] = experience;
const projects: Project[] = projectData;

const links = {
  linkedin: 'https://www.linkedin.com/in/harmish2111patel/',
  github: 'https://github.com/harmishpatel21',
  medium: 'https://medium.com/@harmishp'
};

const App: React.FC = () => {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');
  const [posts, setPosts] = useState<BlogPost[]>(samplePosts);

  useEffect(() => {
    // The browser looks for the anchor before React has rendered it.
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
    fetchMediumFeed().then((feed) => {
      if (feed.length) setPosts(feed.slice(0, 6));
    });
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem('theme-choice', next);
    } catch {
      /* private browsing: the choice lasts for this visit */
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="wrap">
        <a className="site-name" href="#main">Harmish Patel</a>
        <nav aria-label="Primary">
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#writing">Writing</a>
          <a href="#contact">Contact</a>
        </nav>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? 'Light' : 'Dark'} mode
        </button>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-label="Introduction">
          <div className="wrap">
            <h1>I build machine learning systems, from first experiment to agents in production.</h1>
            <p className="actions">
              <a className="button" href={links.linkedin}>Message me on LinkedIn</a>
              <a href="#projects">See my projects</a>
            </p>
          </div>
          <Conveyor />
        </section>

        <section id="about" className="wrap about">
          <img src={photo} width={600} height={800} alt="Harmish Patel standing in front of a window with a city view" />
          <div>
            <h2>I’m Harmish, a Senior Machine Learning Scientist in Toronto.</h2>
            <p>
              Over 5+ years I’ve worked across computer vision, language and tabular data. I train models, find out where
              they break, and pair them with LLM agents that take on real work.
            </p>
          </div>
        </section>

        <section id="skills" className="wrap block">
          <h2>How I work, end to end</h2>
          <ol className="flow">
            {skills.map((s) => (
              <li key={s.name}>
                <StepArt name={s.name} />
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <p className="stack">{s.tools.join(', ')}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="projects-band">
          <div className="wrap">
          <h2>Projects</h2>
          <div className="projects">
            {projects.map((p) => (
              <article className={p.url ? 'project project-link' : 'project'} key={p.name}>
                <ProjectArt name={p.art} />
                <h3>{p.url ? <a href={p.url}>{p.name}</a> : p.name}</h3>
                <p>{p.description}</p>
                <p className="stack">{p.techStack.join(', ')}</p>
              </article>
            ))}
          </div>
          </div>
        </section>

        <section id="experience" className="band">
          <div className="wrap">
            <h2>Experience</h2>
            <div className="roles">
              {jobs.flatMap((job) =>
                job.roles.map((role) => (
                  <article key={job.company + role.title}>
                    <p className="dates">{role.dates}</p>
                    <h3>{role.title}</h3>
                    <p className="company">{job.company}, {job.place}</p>
                    <ul>
                      {role.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        <div className="wrap split">
          <section id="writing">
            <h2>Writing</h2>
            <ul className="posts">
              {posts.map((post) => (
                <li key={post.link}>
                  <a href={post.link}>{post.title}</a>
                  <p>{post.excerpt}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="education">
            <h2>Education</h2>
            <dl className="schools">
              {education.map((e) => (
                <div key={e.school}>
                  <dt>{e.school}</dt>
                  <dd>{e.degree}<br />{e.dates}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>

      <footer id="contact" className="site-footer">
        <div className="wrap">
          <h2>Building something with models or agents? I’d like to hear about it.</h2>
          <p className="actions">
            <a className="button" href={links.linkedin}>Message me on LinkedIn</a>
            <a href={links.github}>GitHub</a>
            <a href={links.medium}>Medium</a>
          </p>
        </div>
      </footer>
    </>
  );
};

export default App;
