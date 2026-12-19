import React from "react";
import resumePdf from "./Matt-Austin-Resume.pdf";
import data from "./resume.json";
import "./ResumePage.css";

export default function ResumePage() {
  return (
    <main className="resume">
      <nav aria-label="Résumé">
        <a href="/">Portfolio</a>
        <a href={resumePdf} target="_blank" rel="noopener noreferrer">
          Open PDF
        </a>
        <a href={resumePdf} download="Matt-Austin-Resume.pdf">
          Download PDF
        </a>
      </nav>
      <article>
        <h1>Matt Austin</h1>
        <strong>Senior Software Engineer</strong>
        <div>
          <a href="mailto:mpaustin13@gmail.com">mpaustin13@gmail.com</a> ·{" "}
          <a href="/">mattpaustin.com</a>
        </div>
        <h2>Experience</h2>
        {data.roles.map(({ heading, items }) => (
          <section key={heading[0]}>
            <h3>{heading[0]}</h3>
            <strong>{heading[1]}</strong>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <h2>Education</h2>
        {data.school.map((line) => (
          <div key={line}>{line}</div>
        ))}
        <h2>Technical Skills</h2>
        {data.skills.map((skill) => (
          <div key={skill}>
            <strong>{skill.split(":")[0]}</strong>
            {skill.slice(skill.indexOf(":"))}
          </div>
        ))}
        <h2>Projects</h2>
        {data.projects.map(([title, url, description]) => (
          <div key={title}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {title}
            </a>{" "}
            — {description}
          </div>
        ))}
      </article>
    </main>
  );
}
