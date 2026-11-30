import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const projects: {
  name: string;
  category: string;
  tools: string;
  image: string;
  link?: string;
}[] = [
  {
    name: "Wadke Associates",
    category: "Website Design · UI/UX",
    tools: "HTML, CSS, JavaScript, responsive layouts, animations",
    image: `${import.meta.env.BASE_URL}images/projects/wadke.webp`,
    link: "https://github.com/madhur24013/wadke-associates",
  },
  {
    name: "Khyati Makeovers",
    category: "Website Design · UI/UX",
    tools: "HTML, CSS, JavaScript, bookings and enrolment flow",
    image: `${import.meta.env.BASE_URL}images/projects/khyati.webp`,
    link: "https://khyatimakeovers.com/",
  },
  {
    name: "Neat Theory Cleaning",
    category: "Website Design · Frontend",
    tools: "HTML, CSS, JavaScript, GitHub",
    image: `${import.meta.env.BASE_URL}images/projects/neat.webp`,
    link: "https://github.com/madhur24013/neat-theory-cleaning-website",
  },
  {
    name: "ScaleUp Digital",
    category: "Branding · Creative Strategy",
    tools: "Visual identity, Instagram strategy, content direction",
    image: `${import.meta.env.BASE_URL}images/projects/scaleup.webp`,
  },
  {
    name: "Apni Patshala",
    category: "Operations · Process Design",
    tools: "SOPs, academic workflows, curriculum frameworks",
    image: `${import.meta.env.BASE_URL}images/projects/patshala.webp`,
  },
  {
    name: "Smart Vacuum Robot",
    category: "Robotics · Academic",
    tools: "C++, Arduino IDE, hardware",
    image: `${import.meta.env.BASE_URL}images/projects/vacuum.webp`,
    link: "https://github.com/madhur24013/smart-vacuum-robot",
  },
  {
    name: "Almost There",
    category: "Creative Direction · Storytelling",
    tools: "Claude Code, CapCut",
    image: `${import.meta.env.BASE_URL}images/projects/almost.webp`,
  },
];

const Work = () => {
  useGSAP(() => {
  let translateX: number = 0;

  function setTranslateX() {
    const box = document.getElementsByClassName("work-box");
    const rectLeft = document
      .querySelector(".work-container")!
      .getBoundingClientRect().left;
    const rect = box[0].getBoundingClientRect();
    const parentWidth = box[0].parentElement!.getBoundingClientRect().width;
    let padding: number =
      parseInt(window.getComputedStyle(box[0]).padding) / 2;
    translateX = rect.width * box.length - (rectLeft + parentWidth) + padding;
  }

  let timeline = gsap.timeline({
    scrollTrigger: {
      trigger: ".work-section",
      start: "top top",
      // Recomputed on every refresh so the pin length stays right after fonts, images and resizes.
      end: () => {
        setTranslateX();
        return `+=${translateX}`;
      },
      scrub: true,
      pin: true,
      invalidateOnRefresh: true,
      id: "work",
    },
  });

  timeline.to(".work-flex", {
    x: () => -translateX,
    ease: "none",
  });

  // Clean up (optional, good practice)
  return () => {
    timeline.kill();
    ScrollTrigger.getById("work")?.kill();
  };
}, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => (
            <div className="work-box" key={project.name}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.name}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
              </div>
              <WorkImage image={project.image} alt={project.name} link={project.link} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
