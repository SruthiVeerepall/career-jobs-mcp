import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildProfile, extractSkills } from '../dist/resume/build-profile.js';
import { ROLE_TIERS, SKILLS, scoringFamilies, skillWeightFor } from '../dist/resume/skill-taxonomy.js';
import { byJdMatch, matchDescription, preferredSpans, skillStrength } from '../dist/resume/jd-match.js';

const profile = buildProfile(`Jane Doe
SKILLS
Java, Spring Boot, Angular, AWS, Kafka, Docker, PostgreSQL

EXPERIENCE
Java Developer | Northwind | Jan 2021 - Present
- Built Java microservices with Spring Boot on AWS, streaming events through Kafka.
- Moved Java batch jobs to Spring Boot, deployed on AWS ECS with Docker; Kafka consumers.
- Tuned Java and Spring Boot APIs over PostgreSQL; AWS Lambda jobs fed by Kafka.
- PostgreSQL schema design; PostgreSQL query tuning.`);

// A Java developer who used Python once, in a side project (the case that used to score 100%).
const javaDevWithPythonProject = buildProfile(`Jordan Ellis
SKILLS
Java, Spring Boot, AWS, Python

EXPERIENCE
Java Developer | Contoso | Jan 2021 - Present
- Built Java services with Spring Boot on AWS.
- Migrated Java batch jobs to Spring Boot.
- Java and Spring Boot APIs on AWS.

PROJECTS
- Expense tracker written in Python.`);

test('a JD asking only for the resume\'s skills is a 100% match', () => {
  const jd = matchDescription('We need Java and Spring Boot experience, plus AWS and Kafka.', profile);
  assert.equal(jd.status, 'scored');
  assert.equal(jd.percent, 100);
  assert.deepEqual(jd.missingSkills, []);
});

test('a JD for a different stack scores low and lists what is missing', () => {
  const jd = matchDescription('Strong Python, Django and Go (Golang) skills. Docker a plus.', profile);
  assert.equal(jd.status, 'scored');
  assert.ok(jd.percent < 20, `expected < 20, got ${jd.percent}`);
  assert.deepEqual(jd.matchedSkills, ['Docker']);
  assert.ok(jd.missingSkills.includes('Python') && jd.missingSkills.includes('Django'));
});

test('missing a core skill costs more than missing a tool', () => {
  const missingCore = matchDescription('Java, Python, Docker.', profile).percent;
  const missingTool = matchDescription('Java, Python, Docker, Terraform.', profile).percent;
  const missingOnlyTool = matchDescription('Java, Docker, Terraform.', profile).percent;
  assert.ok(missingOnlyTool > missingCore);
  assert.ok(missingTool < missingCore);
});

test('an unreadable or skill-free JD is unscored, not zero', () => {
  assert.deepEqual(matchDescription(undefined, profile), { percent: null, status: 'no-description', matchedSkills: [], missingSkills: [] });
  assert.equal(matchDescription('Join our friendly team and grow your career.', profile).status, 'no-known-skills');
});

test('byJdMatch sorts best fit first and unscored last', () => {
  const rows = [{ jdMatchPercent: null }, { jdMatchPercent: 20 }, { jdMatchPercent: 0 }, { jdMatchPercent: 90 }];
  assert.deepEqual(rows.sort(byJdMatch).map((r) => r.jdMatchPercent), [90, 20, 0, null]);
});

test('every skill the JD asks for that the resume lacks lowers the score', () => {
  // Each of these was outside the taxonomy once, so the JD scored 100% on Java alone.
  const jd = matchDescription(
    'Required: Java, Spring Boot, Cassandra, Elasticsearch. Experience with Datadog, Grafana, Helm, OpenShift, gRPC, Redux, Jest and Gradle.',
    profile,
  );
  assert.ok(jd.percent < 60, `expected < 60, got ${jd.percent}`);
  for (const s of ['Cassandra', 'Elasticsearch', 'Datadog', 'Grafana', 'Helm', 'OpenShift', 'gRPC', 'Redux', 'Jest', 'Gradle']) {
    assert.ok(jd.missingSkills.includes(s), `${s} should be missing`);
  }
  const fewer = matchDescription('Java, Spring Boot, Cassandra.', profile).percent;
  const more = matchDescription('Java, Spring Boot, Cassandra, Gradle.', profile).percent;
  assert.ok(more < fewer, 'adding a missing skill must lower the percentage');
});

test('a skill implied by the resume is not a gap', () => {
  // PostgreSQL is SQL; a JD asking for "SQL" should not penalise it.
  const jd = matchDescription('Java and strong SQL.', profile);
  assert.equal(jd.percent, 100);
  assert.ok(jd.matchedSkills.includes('SQL'));
});

test('English words are not read as skills', () => {
  const jd = matchDescription('The rest of the team will go live with soap. Java required.', profile);
  assert.deepEqual(jd.missingSkills, []);
});

test('a skill the JD repeats weighs more than one it names once', () => {
  // Same skills, same tiers (Java core, Python core); only the repetition differs.
  const javaHeavy = matchDescription('Java. Java services. Java APIs. Python a plus.', profile).percent;
  const pythonHeavy = matchDescription('Python. Python services. Python APIs. Java a plus.', profile).percent;
  const even = matchDescription('Java and Python.', profile).percent;
  assert.equal(even, 50);
  assert.ok(javaHeavy > even, `repeating a skill the resume has should raise the score (${javaHeavy})`);
  assert.ok(pythonHeavy < even, `repeating a skill the resume lacks should lower it (${pythonHeavy})`);
});

test('emphasis is capped so keyword stuffing cannot dominate', () => {
  const stuffed = matchDescription(`${'Java '.repeat(40)} Python.`, profile).percent;
  // 10*3 / (10*3 + 10*1) = 75 — the cap, not 40x.
  assert.equal(stuffed, 75);
});

test('every JD skill found in the resume is still 100%, however often repeated', () => {
  assert.equal(matchDescription('Java, Java, Java, Spring Boot, Kafka, Kafka.', profile).percent, 100);
});

test('a skill only listed or used in a side project earns partial credit', () => {
  const python = javaDevWithPythonProject.skills.find((s) => s.name === 'Python');
  assert.equal(python.workMentions, 0);
  assert.equal(skillStrength(python), 0.5);
  const java = javaDevWithPythonProject.skills.find((s) => s.name === 'Java');
  assert.ok(java.workMentions >= 3);
  assert.equal(skillStrength(java), 1);
});

test('a Python-heavy JD is not a 100% match for a Java developer with one Python project', () => {
  const pythonJd = matchDescription(
    'Senior Python engineer. Python services, Python APIs, Python data pipelines, Python testing. AWS experience a plus.',
    javaDevWithPythonProject,
  );
  assert.ok(pythonJd.percent < 65, `expected < 65, got ${pythonJd.percent}`);
  assert.ok(pythonJd.matchedSkills.includes('Python'), 'Python is still matched, only weaker');

  const javaJd = matchDescription(
    'Java engineer. Java services, Java APIs with Spring Boot, Java testing. Python a plus. AWS.',
    javaDevWithPythonProject,
  );
  assert.ok(javaJd.percent >= 90, `expected >= 90, got ${javaJd.percent}`);
  assert.ok(javaJd.percent > pythonJd.percent + 25);
});

test('a skill under a preferred heading counts half', () => {
  // Java and Python are both core skills; the resume has Java only.
  assert.equal(matchDescription('Requirements: Java. Python.', profile).percent, 50);
  // 10 / (10 + 5)
  assert.equal(matchDescription('Requirements: Java. Preferred Qualifications: Python.', profile).percent, 67);
  // 5 / (5 + 10): a preferred skill the resume has earns half as well.
  assert.equal(matchDescription('Requirements: Python. Nice to Have: Java.', profile).percent, 33);
});

test('a preferred section ends at the next heading', () => {
  const text = 'Preferred Qualifications: Python. Requirements: Java. Terraform.';
  const spans = preferredSpans(text);
  assert.deepEqual(spans.map(([a, b]) => text.slice(a, b)), ['Preferred Qualifications: Python. ']);
  // Terraform (tool tier, missing) is required again: 10 / (10 + 5 + its full weight).
  const required = matchDescription('Requirements: Java. Terraform.', profile).percent;
  const withPreferredFirst = matchDescription(text, profile).percent;
  assert.ok(withPreferredFirst < required);
  assert.ok(withPreferredFirst > matchDescription('Requirements: Python. Java. Terraform.', profile).percent);
});

test('real preferred headings, on descriptions flattened to one line', () => {
  for (const heading of [
    'Preferred Qualifications', 'Preferred Skills:', 'Preferred Experience', 'Desired Qualifications:',
    'Desired:', 'Preferred Requirements', 'Nice to Have', 'Nice To Have:', 'Bonus Points',
    'Preferred Additional Skills:', 'PREFERRED QUALIFICATIONS', 'What Would Be Nice To Have:',
    'Preferred Knowledge And Experience', 'Preferred Background', 'Preferred Tech Stack Experience:',
  ]) {
    const text = `Build Java services with the team ${heading} Experience with Python What We Offer Great pay`;
    const optional = preferredSpans(text).map(([a, b]) => text.slice(a, b)).join('|');
    assert.ok(optional.includes('Python'), `${heading}: Python should be optional`);
    assert.ok(!optional.includes('Java') && !optional.includes('Great pay'), `${heading}: got "${optional}"`);
  }
});

test('prose and mixed headings do not open a preferred section', () => {
  for (const text of [
    'Tell us how you meet the minimum and desired qualifications for this position. Java. Python.',
    'Required and Preferred Skills: Java. Python.',
    'Share your preferred location and preferred method of contact. Java. Python.',
    'Eligible for an annual bonus. Java. Python.',
  ]) {
    assert.equal(matchDescription(text, profile).percent, 50, text);
  }
});

test('one sentence can be optional on its own', () => {
  const optional = (text) => preferredSpans(text).map(([a, b]) => text.slice(a, b).trim());
  assert.deepEqual(optional('Strong Java. PostgreSQL or MySQL experience is a plus. Kafka daily.'), ['PostgreSQL or MySQL experience is a plus']);
  assert.deepEqual(optional('Databases: SQL (Postgres/MySQL) + NoSQL (MongoDB preferred). Java.'), ['(MongoDB preferred)']);
  assert.deepEqual(optional('Java. Tools: Git, Docker (good to have). Kafka.'), ['Tools: Git, Docker (good to have)']);
  assert.deepEqual(optional('Java. Bonus points for Terraform experience. Kafka.'), ['Bonus points for Terraform experience']);
  assert.deepEqual(optional('Java. ServiceNow experience is preferred but not required. Kafka.'), ['ServiceNow experience is preferred but not required']);
});

test('a skill both required and preferred is weighted by the share that is optional', () => {
  // Python: 2 mentions (emphasis 1.5), one optional → 10 × 1.5 × 0.75 = 11.25; Java 10.
  assert.equal(matchDescription('Requirements: Java. Python. Nice to Have: Python.', profile).percent, 47);
});

test('skill strength scale', () => {
  assert.equal(skillStrength({ mentions: 5, workMentions: 3 }), 1);
  assert.equal(skillStrength({ mentions: 3, workMentions: 2 }), 0.9);
  assert.equal(skillStrength({ mentions: 2, workMentions: 1 }), 0.8);
  assert.equal(skillStrength({ mentions: 2, workMentions: 0 }), 0.5);
  // No experience header: judged by total mentions, never as "listed only".
  assert.equal(skillStrength({ mentions: 1 }), 0.8);
  assert.equal(skillStrength({ mentions: 4 }), 1);
});

// ---------------------------------------------------------------------------
// role-relative weights, implied skills, context-matched names
// ---------------------------------------------------------------------------

const names = (text) => extractSkills(text).map((s) => s.name);

test('taxonomy tables name only skills that exist', () => {
  const known = new Set(SKILLS.map((s) => s.name));
  assert.equal(known.size, SKILLS.length, 'duplicate skill name');
  for (const s of SKILLS) for (const n of s.impliedBy ?? []) assert.ok(known.has(n), `${s.name} impliedBy unknown "${n}"`);
  for (const [family, tiers] of Object.entries(ROLE_TIERS)) {
    for (const n of Object.keys(tiers)) assert.ok(known.has(n), `ROLE_TIERS.${family} names unknown "${n}"`);
  }
});

test('a skill is worth what it is worth in the role of that job', () => {
  // Tier weights when the title names no specific role.
  assert.equal(skillWeightFor('Terraform', scoringFamilies(undefined)), 3);
  assert.equal(skillWeightFor('Terraform', scoringFamilies('Software Engineer')), 3);
  assert.equal(skillWeightFor('Python', scoringFamilies('Software Engineer')), 10);
  // In its own role a defining tool is core; a language from another role is context.
  assert.equal(skillWeightFor('Terraform', scoringFamilies('Senior DevOps Engineer')), 10);
  assert.equal(skillWeightFor('Python', scoringFamilies('Senior DevOps Engineer')), 5);
  assert.equal(skillWeightFor('SQL', scoringFamilies('Data Analyst')), 10);
  assert.equal(skillWeightFor('Python', scoringFamilies('Data Analyst')), 7);
  assert.equal(skillWeightFor('Selenium', scoringFamilies('QA Automation Engineer')), 10);
  assert.equal(skillWeightFor('React', scoringFamilies('Frontend Engineer')), 10);
  assert.equal(skillWeightFor('Java', scoringFamilies('Frontend Engineer')), 5);
  // Backend jobs keep the tiers they always had.
  assert.equal(skillWeightFor('Java', scoringFamilies('Java Developer')), 10);
  assert.equal(skillWeightFor('Docker', scoringFamilies('Java Developer')), 3);
  assert.equal(skillWeightFor('Terraform', scoringFamilies('Java Developer')), 3);
  // Full stack is backend and frontend at once.
  assert.equal(skillWeightFor('Java', scoringFamilies('Full Stack Developer')), 10);
  assert.equal(skillWeightFor('React', scoringFamilies('Full Stack Developer')), 10);
  // No family of its own: general practice everywhere.
  assert.equal(skillWeightFor('Git', scoringFamilies('Data Analyst')), 3);
});

test('the job title changes the score of the same description', () => {
  const devops = buildProfile(`Jordan Ellis
EXPERIENCE
DevOps Engineer | Northwind | Jan 2021 - Present
- Terraform modules, Kubernetes clusters and Terraform pipelines on AWS.
- Kubernetes upgrades; Terraform state; AWS networking.
- AWS cost reviews; Kubernetes operators.`);
  const text = 'Requirements: Terraform, Kubernetes, AWS. Python.';
  // Untitled: Python (10) outweighs Terraform + Kubernetes + AWS (3 + 3 + 5).
  assert.equal(matchDescription(text, devops).percent, 52);
  // As a DevOps job: 30 of 35.
  assert.equal(matchDescription(text, devops, undefined, 'DevOps Engineer').percent, 86);
});

test('each kind of resume scores its own kind of job highest', () => {
  const resume = (title, bullets) => buildProfile(`Jordan Ellis\nEXPERIENCE\n${title} | Contoso | Jan 2021 - Present\n${bullets}`);
  const people = {
    java: resume('Java Developer', '- Java and Spring Boot microservices on AWS with Kafka and PostgreSQL.\n- Java REST APIs; Spring Boot; Docker; JUnit.'),
    dotnet: resume('.NET Developer', '- C# and ASP.NET Core Web API with Entity Framework and SQL Server on Azure.\n- C# services; LINQ; xUnit; Azure DevOps.'),
    devops: resume('DevOps Engineer', '- Terraform and Kubernetes on AWS; Jenkins pipelines; Docker; Linux.\n- Python and Bash scripts; Prometheus and Grafana; Helm.'),
    analyst: resume('Data Analyst', '- SQL reporting; Tableau and Power BI dashboards; Excel; Python with pandas.\n- SQL on Snowflake; statistics; A/B testing.'),
    qa: resume('QA Automation Engineer', '- Selenium and Java frameworks with TestNG and Cucumber; Playwright.\n- Postman API testing; Jenkins; SQL; regression testing.'),
    frontend: resume('Frontend Engineer', '- React and TypeScript with Next.js and Redux; HTML and CSS.\n- Jest and Cypress tests; GraphQL; Tailwind.'),
  };
  const jobs = {
    java: ['Java Developer', 'Java, Spring Boot, microservices, REST APIs, Kafka, AWS, PostgreSQL, Docker, JUnit, CI/CD.'],
    dotnet: ['.NET Developer', 'C#, .NET Core, ASP.NET, Entity Framework, SQL Server, Azure, REST APIs, LINQ, unit tests with xUnit, CI/CD.'],
    devops: ['DevOps Engineer', 'AWS, Terraform, Kubernetes, Docker, CI/CD with Jenkins, Linux, Python scripting, Prometheus, Grafana, cloud.'],
    analyst: ['Data Analyst', 'SQL, Tableau, Power BI, Excel, Python, statistics, data visualization, data analysis, A/B testing, Snowflake.'],
    qa: ['QA Automation Engineer', 'Test automation with Selenium and Playwright, Java, TestNG, Cucumber, API testing with Postman, SQL, CI/CD, regression testing.'],
    frontend: ['Frontend Engineer', 'React, TypeScript, JavaScript, Next.js, Redux, HTML, CSS, Jest, Cypress, GraphQL.'],
  };
  for (const [who, profile] of Object.entries(people)) {
    const score = (k) => matchDescription(jobs[k][1], profile, undefined, jobs[k][0]).percent;
    const own = score(who);
    // Not 100: a skill these short resumes use once earns 0.8 of its weight.
    assert.ok(own >= 80, `${who} resume on its own job: ${own}`);
    for (const other of Object.keys(jobs)) {
      if (other !== who) assert.ok(score(other) <= own - 30, `${who} resume scores ${score(other)} on the ${other} job, ${own} on its own`);
    }
  }
});

test('an umbrella or parent skill is not a gap when the resume names a specific one', () => {
  const p = buildProfile(`Jordan Ellis
EXPERIENCE
Developer | Fabrikam | Jan 2021 - Present
- Services on AWS and AWS Lambda; AWS S3. Jenkins pipelines; Jenkins agents; Jenkins jobs.
- Spring Boot APIs; Spring Boot batch; Spring Boot tests. Tableau; Tableau; Tableau.
- Next.js; Next.js; Next.js. Helm; Helm; Helm. JUnit; JUnit; JUnit.`);
  for (const text of [
    'Cloud experience.', 'CI/CD pipelines.', 'Java.', 'Spring Framework.', 'Data analysis.', 'Data visualization.',
    'JavaScript.', 'React.', 'Kubernetes.', 'Docker.', 'Automated testing.',
  ]) {
    const jd = matchDescription(text, p);
    assert.equal(jd.percent, 100, `${text} → missing ${jd.missingSkills}`);
  }
  // …and nothing it does not have.
  assert.equal(matchDescription('Azure and Python.', p).percent, 0);
});

test('Go is the language only where a technology is being named', () => {
  for (const text of [
    'Experience in Go.', 'Python, Go, or Java', 'Go/Python services', 'Languages: Go', 'Backend (Go)', 'Golang',
    'Strong Go skills', 'Go developer', 'Java and Go', 'Go and Rust', 'build Go microservices',
  ]) assert.ok(names(text).includes('Go'), text);
  for (const text of [
    'Go-to-Market team', 'Go To Market strategy', 'Go ahead, apply today.', 'Go beyond reporting.', 'Go in the field with reps.',
    'Go-Live support', 'Ready to Go Further?', 'We Go Together.', 'go live with the team',
  ]) assert.ok(!names(text).includes('Go'), text);
});

test('R is the language only in a list of tools', () => {
  for (const text of ['SQL, Python, R, or SAS', 'Python or R.', 'experience in R', 'R/Python', 'R programming', 'using R and Python', 'RStudio', 'tidyverse']) {
    assert.ok(names(text).includes('R Programming'), text);
  }
  for (const text of ['R&D team', 'Toys R Us', 'John R. Smith', 'Series R funding', 'the R-value']) {
    assert.ok(!names(text).includes('R Programming'), text);
  }
});

test('role vocabulary is recognised', () => {
  const each = {
    'Entity Framework': 'Entity Framework Core', LINQ: 'LINQ queries', Blazor: 'Blazor', WPF: 'WPF and WinForms', xUnit: 'NUnit', 'VB.NET': 'VB.NET',
    'Azure DevOps': 'Azure DevOps', pytest: 'pytest', Celery: 'Celery workers', SQLAlchemy: 'SQLAlchemy', JSP: 'JSP and Servlets', Tomcat: 'Apache Tomcat',
    WebLogic: 'WebSphere', JMS: 'JMS queues', Flink: 'Apache Flink', 'AWS Glue': 'AWS Glue', 'Data Warehouse': 'data warehousing', Informatica: 'Informatica',
    'Test Automation': 'automation frameworks', 'API Testing': 'REST Assured', Appium: 'Appium', 'Manual Testing': 'manual testing',
    'Regression Testing': 'regression suites', 'Performance Testing': 'load testing', TestRail: 'TestRail', Storybook: 'Storybook',
    'Web Accessibility': 'WCAG 2.1', Istio: 'service mesh', 'Backlog Management': 'backlog grooming', OKRs: 'OKRs', REST: 'Web API',
  };
  for (const [skill, text] of Object.entries(each)) assert.ok(names(`Experience with ${text}.`).includes(skill), `${text} → ${skill}`);
  // Words that are not these skills.
  assert.deepEqual(names('We offer accessibility accommodations. Fresh celery in the kitchen. A dapper team.'), []);
  // ".NET" inside "VB.NET" is not a second skill.
  assert.deepEqual(names('VB.NET'), ['VB.NET']);
});
