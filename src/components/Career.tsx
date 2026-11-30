import "./styles/Career.css";

const jobs = [
  {
    role: "Cybersecurity Intern",
    company: "Hacktify",
    year: "2024",
    text: "Ran web application vulnerability assessments and penetration tests, finding issues like XSS and SQL injection with Burp Suite, Nmap and Wireshark.",
  },
  {
    role: "Academic Expert",
    company: "Apni Patshala",
    year: "2025",
    text: "Built SOPs, academic workflows and curriculum frameworks for 52+ digital learning centres reaching 8,563+ students, and led intern onboarding.",
  },
  {
    role: "Business Development Executive",
    company: "Vridora Realtors",
    year: "2026",
    text: "Worked with HNI and Ultra-HNI clients on luxury real estate, managed relationships and negotiations, and closed a deal of about ₹3.3 crore.",
  },
];

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          {jobs.map((job) => (
            <div className="career-info-box" key={job.role}>
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{job.role}</h4>
                  <h5>{job.company}</h5>
                </div>
                <h3>{job.year}</h3>
              </div>
              <p>{job.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Career;
