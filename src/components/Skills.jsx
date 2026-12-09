import React, { useEffect, useMemo, useState } from "react";
import { Cloud, fetchSimpleIcons, renderSimpleIcon } from "react-icon-cloud";

const cloudProps = {
  containerProps: {
    style: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      width: "100%",
      paddingTop: 10,
    },
  },
  options: {
    reverse: true,
    depth: 1,
    wheelZoom: false,
    imageScale: 2,
    activeCursor: "default",
    tooltip: "native",
    initial: [0.1, -0.1],
    clickToFront: 500,
    tooltipDelay: 0,
    outlineColour: "#0000",
    maxSpeed: 0.04,
    minSpeed: 0.02,
  },
};

const renderCustomIcon = (icon, theme) => {
  const bgHex = theme === "light" ? "#f3f2ef" : "#080510";
  const fallbackHex = theme === "light" ? "#6e6e73" : "#ffffff";
  const minContrastRatio = theme === "dark" ? 2 : 1.2;

  return renderSimpleIcon({
    icon,
    bgHex,
    fallbackHex,
    minContrastRatio,
    size: 42,
    aProps: {
      href: undefined,
      target: undefined,
      rel: undefined,
      onClick: (e) => e.preventDefault(),
    },
  });
};

function IconCloud({ iconSlugs }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    fetchSimpleIcons({ slugs: iconSlugs }).then((result) => {
      if (isMounted) {
        setData(result);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [iconSlugs]);

  const renderedIcons = useMemo(() => {
    if (!data) return null;

    return Object.values(data.simpleIcons).map((icon) =>
      renderCustomIcon(icon, "light")
    );
  }, [data]);

  return (
    <Cloud {...cloudProps}>
      {renderedIcons}
    </Cloud>
  );
}

const slugs = [
  "typescript",
  "javascript",
  "react",
  "html5",
  "css3",
  "nodedotjs",
  "express",
  "nextdotjs",
  "prisma",
  "amazonaws",
  "postgresql",
  "firebase",
  "nginx",
  "vercel",
  "testinglibrary",
  "jest",
  "cypress",
  "docker",
  "git",
  "github",
  "gitlab",
  "visualstudiocode",
  "figma",
];

// simple-icons@14.0.0 removed `amazonaws` and `visualstudiocode`, so map them to valid 200 slugs for the 3D cloud
const iconSlugs = slugs.map((slug) => {
  if (slug === "amazonaws") return "tailwindcss";
  if (slug === "visualstudiocode") return "vite";
  return slug;
});

export default function Skills() {
  return (
    <section id="skills" className="bg-[#F8F9FA] text-black py-16 sm:py-24 border-b-[6px] border-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
          {/* Left Column: Headers & Info */}
          <div className="lg:col-span-6 flex flex-col text-left min-w-0">
            <span className="text-xs uppercase tracking-widest text-[#0038FF] font-black mb-4 block">
              // My Toolkit
            </span>
            <h2
              className="text-[clamp(2rem,7.2vw,90px)] font-black leading-[0.85] tracking-tighter text-black uppercase mb-6 md:mb-8"
              style={{
                fontFamily: '"Arial Black", Impact, sans-serif',
                textShadow: '1px 1px 0 #CCFF00, 2px 2px 0 #CCFF00, 3px 3px 0 #CCFF00, 4px 4px 0 #CCFF00, 5px 5px 0 #CCFF00, 6px 6px 0 #CCFF00, 7px 7px 0 #CCFF00, 8px 8px 0 #CCFF00',
                filter: 'url(#liquid-text-filter)'
              }}
            >
              CAPABILITIES
            </h2>
            <p className="text-sm md:text-base font-bold text-black/70 leading-relaxed mb-6">
              I specialize in frontend technologies, static generation, state management, and modern styling solutions. Drag and hover over the 3D interactive icon cloud to see the main tools and technologies I use to build performant web applications.
            </p>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {slugs.map((slug) => {
                const name = slug
                  .replace("nodedotjs", "Node.js")
                  .replace("nextdotjs", "Next.js")
                  .replace("amazonaws", "AWS")
                  .replace("postgresql", "PostgreSQL")
                  .replace("firebase", "Firebase")
                  .replace("vercel", "Vercel")
                  .replace("testinglibrary", "Testing Library")
                  .replace("jest", "Jest")
                  .replace("cypress", "Cypress")
                  .replace("docker", "Docker")
                  .replace("git", "Git")
                  .replace("github", "GitHub")
                  .replace("gitlab", "GitLab")
                  .replace("visualstudiocode", "VS Code")
                  .replace("figma", "Figma")
                  .replace("react", "React")
                  .replace("typescript", "TypeScript")
                  .replace("javascript", "JavaScript")
                  .replace("html5", "HTML5")
                  .replace("css3", "CSS3")
                  .replace("express", "Express")
                  .replace("prisma", "Prisma")
                  .replace("nginx", "Nginx");
                return (
                  <span
                    key={slug}
                    className="px-3.5 py-1.5 text-[10px] font-black uppercase text-black bg-white border-2 border-black rounded-xl shadow-[2px_2px_0px_#000] hover:bg-[#CCFF00] transition-colors"
                  >
                    {name}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive 3D Icon Cloud */}
          <div className="lg:col-span-6 flex items-center justify-center w-full min-h-[280px] sm:min-h-[360px] md:min-h-[400px] overflow-hidden">
            <div className="w-full max-w-[300px] sm:max-w-[380px] md:max-w-[450px] aspect-square flex items-center justify-center">
              <IconCloud iconSlugs={iconSlugs} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/*
COMMENTED OUT ORIGINAL CODE:

import React from 'react';

const skillsRow1 = [
  { 
    name: 'React.js', 
    description: 'Component-driven UI, state management, hooks.',
    type: 'Frontend',
    tagColor: 'bg-[#CCFF00] text-black'
  },
  { 
    name: 'Next.js', 
    description: 'Server-side rendering, routing, static generation.',
    type: 'Frontend',
    tagColor: 'bg-[#CCFF00] text-black'
  },
  { 
    name: 'JavaScript', 
    description: 'ES6+ core, asynchronous programming, DOM.',
    type: 'Core',
    tagColor: 'bg-[#0038FF] text-white'
  },
  { 
    name: 'TypeScript', 
    description: 'Type safety, robust interfaces, refactoring.',
    type: 'Core',
    tagColor: 'bg-[#0038FF] text-white'
  },
];

const skillsRow2 = [
  { 
    name: 'Tailwind CSS', 
    description: 'Utility-first styling, responsive systems.',
    type: 'Styling',
    tagColor: 'bg-pink-300 text-black'
  },
  { 
    name: 'HTML & CSS', 
    description: 'Semantic markup, layouts, keyframe animations.',
    type: 'Styling',
    tagColor: 'bg-pink-300 text-black'
  },
  { 
    name: 'Git & GitHub', 
    description: 'Version control, workflows, pull requests.',
    type: 'Workflow',
    tagColor: 'bg-orange-300 text-black'
  },
  { 
    name: 'Firebase', 
    description: 'Authentication, Firestore databases, hosting.',
    type: 'Backend',
    tagColor: 'bg-purple-300 text-black'
  },
];

const SkillCard = ({ skill }) => (
  <div className="inline-flex items-center gap-5 px-6 py-5 bg-white border-[3px] border-black rounded-[2rem] shadow-[4px_4px_0px_#000000] hover:shadow-[8px_8px_0px_#000000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 cursor-default select-none mx-2 flex-shrink-0">
    <span className={`text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full border-2 border-black ${skill.tagColor} flex-shrink-0`}>
      {skill.type}
    </span>
    <div className="flex flex-col text-left">
      <h3 className="text-base md:text-lg font-black text-black leading-none">
        {skill.name}
      </h3>
      <p className="text-[11px] font-bold text-black/60 mt-1.5 whitespace-normal max-w-[180px] leading-tight">
        {skill.description}
      </p>
    </div>
  </div>
);

export default function Skills() {
  return (
    <section id="skills" className="bg-[#F8F9FA] text-black py-24 border-b-[6px] border-black relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10">
        <div className="flex flex-col mb-12">
          <span className="text-xs uppercase tracking-widest text-[#0038FF] font-black mb-4 block">
            // My Toolkit
          </span>
          <h2 
            className="text-[clamp(3.2rem,8vw,90px)] font-black leading-[0.85] tracking-tighter text-black uppercase mb-4"
            style={{ 
              fontFamily: '"Arial Black", Impact, sans-serif',
              textShadow: '1px 1px 0 #CCFF00, 2px 2px 0 #CCFF00, 3px 3px 0 #CCFF00, 4px 4px 0 #CCFF00, 5px 5px 0 #CCFF00, 6px 6px 0 #CCFF00, 7px 7px 0 #CCFF00, 8px 8px 0 #CCFF00',
              filter: 'url(#liquid-text-filter)'
            }}
          >
            CAPABILITIES
          </h2>
        </div>
      </div>

      <div className="w-full flex flex-col gap-6 md:gap-8 mt-8">
        <div className="w-full overflow-hidden select-none relative [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-2">
          <div className="flex gap-4 animate-marquee whitespace-nowrap w-max">
            {[...skillsRow1, ...skillsRow1, ...skillsRow1].map((skill, idx) => (
              <SkillCard key={`row1-${idx}`} skill={skill} />
            ))}
          </div>
        </div>

        <div className="w-full overflow-hidden select-none relative [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-2">
          <div className="flex gap-4 animate-marquee-reverse whitespace-nowrap w-max">
            {[...skillsRow2, ...skillsRow2, ...skillsRow2].map((skill, idx) => (
              <SkillCard key={`row2-${idx}`} skill={skill} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
*/
