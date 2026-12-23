import React, { useEffect, useState } from 'react';
import PipeScan from './components/PipeScan';
import photo from './assets/images/harmish-patel.jpg';
import experience from './data/experience.json';
import projectData from './data/projects.json';
import skills from './data/skills.json';
import education from './data/education.json';
import samplePosts from './data/blogs.json';
import { fetchMediumFeed, type BlogPost } from './utils/medium';

type Project = { name: string; description: string; url?: string; techStack: string[] };
type Job = {
  company: string;
  note?: string;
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
      <header className="site-header wrap">
        <a className="site-name" href="#main">Harmish Patel</a>
        <nav aria-label="Primary">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#writing">Writing</a>
          <a href="#contact">Contact</a>
        </nav>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? 'Light' : 'Dark'} mode
        </button>
      </header>

      <main id="main">
        <section className="hero wrap">
          <div className="hero-text">
            <h1>I build models that find metal loss in pipelines, and agents that check their work.</h1>
            <p className="lede">
              I’m a Senior Machine Learning Scientist in Toronto. For 5+ years I’ve turned deep learning research into
              production systems, with a focus on rigorous evaluation and finding out why a model fails.
            </p>
            <p className="actions">
              <a className="button" href={links.linkedin}>Message me on LinkedIn</a>
              <a href={links.github}>See my GitHub</a>
            </p>
          </div>
          <img src={photo} width={600} height={800} alt="Harmish Patel standing in front of a window with a city view" />
        </section>

        <div className="wrap">
          <PipeScan />
        </div>

        <section id="experience" className="wrap block">
          <h2>Experience</h2>
          {jobs.map((job) => (
            <article className="job" key={job.company}>
              <header>
                <h3>{job.company}</h3>
                <p>{job.place}</p>
                {job.note && <p>{job.note}</p>}
              </header>
              <div>
                {job.roles.map((role) => (
                  <section className="role" key={role.title}>
                    <h4>{role.title}</h4>
                    <p className="dates">{role.dates}</p>
                    <ul>
                      {role.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                  </section>
                ))}
              </div>
            </article>
          ))}
        </section>

        <section id="projects" className="wrap block">
          <h2>Projects</h2>
          <div className="projects">
            {projects.map((p) => (
              <article key={p.name}>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <p className="stack">{p.techStack.join(', ')}</p>
                {p.url && <a href={p.url}>View the code</a>}
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="wrap block">
          <h2>Skills</h2>
          <dl className="rows">
            {Object.entries(skills).map(([group, items]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="writing" className="wrap block">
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

        <section id="education" className="wrap block">
          <h2>Education</h2>
          <dl className="rows">
            {education.map((e) => (
              <div key={e.school}>
                <dt>{e.school}</dt>
                <dd>{e.degree}<br />{e.dates}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer id="contact" className="site-footer">
        <div className="wrap">
          <h2>Working on detection, evaluation or LLM agents? I’d like to hear about it.</h2>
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
