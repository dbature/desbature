// ========================================
// Data model: the single source every visual is calculated from
// ========================================

const profile = {
    name: "Desmond Bature",
    role: "Business Intelligence Analyst | Monitoring, Evaluation and Learning",
    currentRole: "Data Analytics and Automation Manager, Teach For All",
    yearsExperience: 7,
    degree: "MSc Data Analytics",
    certification: {
        code: "PL-300",
        title: "Microsoft Certified: Power BI Data Analyst Associate",
        verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/DESMONDAMOSBATURE-2888/2D20BEFC3CA24A9E?sharingId"
    },
    links: {
        github: "https://github.com/dbature",
        linkedin: "https://www.linkedin.com/in/desbature/",
        email: "mailto:desbature@gmail.com"
    }
};

// Work history, from the CV
const experience = [
    {
        key: "tfa",
        // Primary brand colour, sampled from the organisation's website
        brand: "#CE4652",
        // Tools used in this role (CV plus Desmond's confirmation)
        tools: ["Power BI", "DAX", "Power Query", "SQL", "Python", "Excel", "BigQuery", "Salesforce", "Google Analytics 4", "XLSForm"],
        org: "Teach For All",
        short: "Teach For All",
        title: "Data Analytics and Automation Manager",
        team: "Data, Analysis and Planning Team",
        start: "2026-04",
        end: "now",
        location: "Remote from Nigeria · Global network",
        tags: ["5 global regions", "60+ partner organisations"],
        bullets: [
            "Design, build and maintain the strategic Power BI dashboards used across a global network of 60+ partner organisations, integrating BigQuery, Salesforce and Google Analytics 4 data into governed semantic models.",
            "Built a unified GA4 reporting layer combining four separate analytics properties in BigQuery, surfaced in Power BI with rolling active-user measures.",
            "Designed an AI-assisted automation architecture for survey reporting: a Python pipeline that generates regional presentation decks and a Slack-based conversational interface over the survey data model, with row-level access design and a phased rollout plan.",
            "Own and extend the network survey semantic model, a large multi-year model of staff and CEO engagement data, keeping results comparable across survey cycles.",
            "Diagnose and resolve dashboard and pipeline failures end to end, from Power BI refresh through Power Query to source SQL, including a rewritten fundraising BigQuery view and corrected DAX filter context.",
            "Produce regional analysis and written insight on engagement scores, year-on-year movement and CEO versus staff perception gaps across five regions.",
            "Led an evaluation of the survey platform estate after a forced vendor migration, presenting a costed business case to consolidate two platforms onto one.",
            "Build offline-capable survey instruments in XLSForm and translate technical data issues into plain language for dispersed, cross-time-zone teams."
        ]
    },
    {
        key: "tarl",
        // Primary brand colour, sampled from the organisation's website
        brand: "#00988E",
        // Tools used in this role (CV plus Desmond's confirmation)
        tools: ["Power BI", "DAX", "Power Query", "SQL", "Python", "Excel", "KoboToolbox", "Tableau", "SPSS", "ODK Collect", "CommCare"],
        org: "TaRL Africa",
        short: "TaRL Africa",
        title: "Associate, Program Measurement and Insights",
        start: "2025-06",
        end: "2026-03",
        location: "Kaduna, Katsina and Niger States, Nigeria",
        tags: ["FCDO", "UNICEF"],
        bullets: [
            "Ran the full data lifecycle for FCDO and UNICEF-funded education programmes across three states, from collection design and database development to statistical analysis in SPSS and Python.",
            "Built Power BI and Tableau performance dashboards combining multiple sources with automated KPI tracking, trend analysis and geospatial mapping.",
            "Deployed mobile data collection in KoboToolbox, ODK Collect and CommCare, holding a 98% data accuracy rate against donor monitoring frameworks.",
            "Ran routine Data Quality Assessments and trained 50+ programme staff, government counterparts and partners on data collection, quality assurance and research ethics.",
            "Co-facilitated pause-and-reflect sessions, after-action reviews and CLA workshops, turning findings into documented programme adjustments."
        ]
    },
    {
        key: "creative",
        // Primary brand colour, sampled from the organisation's website
        brand: "#216DB6",
        // Tools used in this role (CV plus Desmond's confirmation)
        tools: ["Power BI", "DAX", "Power Query", "SQL", "Python", "Excel", "KoboToolbox", "Tableau", "Microsoft Access", "SPSS", "Stata", "R"],
        org: "Creative Associates International",
        short: "Creative Assoc.",
        title: "Collaborating, Learning, Adapting and M&E (CLAME) Specialist",
        start: "2024-07",
        end: "2025-03",
        location: "Adamawa State, Nigeria",
        tags: ["USAID"],
        bullets: [
            "Designed and delivered 20+ CLA activities under the USAID Learning Agenda, synthesising evidence for quarterly learning briefs.",
            "Built live relational databases in MySQL and Microsoft Access with automated ETL, validation rules and access controls.",
            "Analysed assessment, HMIS and indicator data in SPSS and Stata, producing 10+ recommendations adopted for adaptive implementation.",
            "Produced 10+ state-level reports, briefs and visualisations in Power BI, Tableau and R, meeting USAID ADS 201 requirements.",
            "Facilitated learning reviews and root cause analysis workshops with government counterparts."
        ]
    },
    {
        key: "irc",
        // Primary brand colour, sampled from the organisation's website
        brand: "#FFC72C",
        // Tools used in this role (CV plus Desmond's confirmation)
        tools: ["Power BI", "DAX", "Power Query", "SQL", "Python", "Excel", "KoboToolbox", "DHIS2"],
        org: "International Rescue Committee (IRC)",
        short: "IRC",
        title: "Roving MEAL Specialist",
        start: "2023-03",
        end: "2024-07",
        location: "Borno and Adamawa States, Nigeria",
        tags: ["USAID", "Crisis-affected areas"],
        bullets: [
            "Established routine monitoring systems across crisis-affected areas in two states: results frameworks, indicator plans, dashboards and beneficiary feedback.",
            "Designed a central management information system drawing on DHIS2 and beneficiary registration, enabling cohort tracking, duplicate detection and USAID F-indicator reporting.",
            "Managed the FY24 Q1 MEL budget of $35K and ran Data Quality Assessments with the USAID MELSA team.",
            "Led implementation and revision of the Activity MEL Plan, aligned with USAID indicators, PIRS and the CLA framework.",
            "Wrote terms of reference and instruments for needs assessments, ASER, TaRL evaluations and EGRA/EGMA baseline and endline studies."
        ]
    },
    {
        key: "tfn",
        // Primary brand colour, sampled from the organisation's website
        brand: "#03874F",
        // Tools used in this role (CV plus Desmond's confirmation)
        tools: ["Power BI", "DAX", "Power Query", "SQL", "Python", "Excel", "KoboToolbox", "SurveyCTO"],
        org: "Teach For Nigeria",
        short: "Teach For Nigeria",
        title: "Senior Data and Impact Officer",
        start: "2021-09",
        end: "2023-02",
        location: "Lagos, Nigeria",
        tags: ["Education"],
        bullets: [
            "Built the Power BI dashboard ecosystem over organisational databases using SQL, Power Query, DAX and automated refresh.",
            "Led baseline, midline and endline impact assessments using quasi-experimental designs, difference-in-differences and mixed methods.",
            "Supervised and coached two Data and Impact Officers and set the data quality strategy: SOPs, audits, inter-rater reliability and GDPR-aligned data protection.",
            "Operationalised the MEL framework with the Head of Impact and Learning: theory of change, logframe, monitoring plan and evaluation strategy.",
            "Designed the MEL toolkit: validated questionnaires, observation checklists, normalised databases and KoboToolbox/SurveyCTO forms."
        ]
    },
    {
        key: "childvoice",
        // Primary brand colour, sampled from the organisation's website
        brand: "#9E1B32",
        // Tools used in this role (CV plus Desmond's confirmation)
        tools: ["Power BI", "DAX", "Power Query", "SQL", "Python", "Excel", "KoboToolbox", "SPSS", "SurveyCTO", "Magpi"],
        org: "ChildVoice International",
        short: "ChildVoice",
        title: "Monitoring and Evaluation Officer",
        start: "2020-07",
        end: "2021-08",
        location: "Adamawa State, Nigeria",
        tags: ["Humanitarian"],
        bullets: [
            "Helped establish the M&E system from the ground up: logframes, monitoring plans, indicator tracking and SOPs.",
            "Built mobile data collection apps in Magpi, SurveyCTO and KoboCollect with GPS, photos and validation, cutting collection cycle time by 50%.",
            "Supervised 15+ case workers and enumerators, running ethics training, daily quality spot-checks and debriefs.",
            "Handled data entry, cleaning and descriptive and inferential analysis in Excel and SPSS for monthly, quarterly and annual reports."
        ]
    }
];

// Headline impact figures, all stated in the CV
const impact = [
    { value: "60+", label: "Partner organisations served", detail: "Teach For All global network" },
    { value: "7", label: "Nigerian states", detail: "Programme data and MEL" },
    { value: "4", label: "International donors", detail: "USAID · FCDO · UNICEF · EC" },
    { value: "50+", label: "Staff and partners trained", detail: "Data collection and quality" }
];

const education = [
    { degree: "Master's degree, Data Analytics", school: "Nexford University (USA)", year: 2026 },
    { degree: "Bachelor's degree, Computer Science", school: "Adamawa State University (Nigeria)", year: 2019 }
];

const certifications = [
    { title: "Microsoft Certified: Power BI Data Analyst Associate", issuer: "Microsoft", note: "PL-300 · Earned Apr 2024 · Valid to Apr 2027", url: "https://learn.microsoft.com/api/credentials/share/en-us/DESMONDAMOSBATURE-2888/2D20BEFC3CA24A9E?sharingId" },
    { title: "MEAL DPro", issuer: "KAYA Connect" },
    { title: "MEAL in Emergencies", issuer: "KAYA Connect" },
    { title: "Planning for Monitoring and Evaluation", issuer: "Philanthropy University" },
    { title: "DIME: Manage Successful Impact Evaluation Surveys", issuer: "World Bank" }
];

const skillGroups = [
    { title: "Business Intelligence", items: ["Power BI", "Semantic modelling", "DAX", "Power Query / M", "TMDL", "Row-level security", "Tableau", "Dashboard design", "Data storytelling"] },
    { title: "Data & SQL", items: ["BigQuery", "SQL", "MySQL", "PostgreSQL", "CTEs & window functions", "View design", "ETL", "Data warehousing", "Data quality diagnostics"] },
    { title: "Programming & Automation", items: ["Python", "pandas", "NumPy", "python-pptx", "openpyxl", "R", "Git", "n8n", "Advanced Excel & VBA"] },
    { title: "Statistical Analysis", items: ["SPSS", "Stata", "R", "SAS", "Regression", "Difference-in-differences", "Hypothesis testing"] },
    { title: "Survey & Data Collection", items: ["XLSForm", "KoboToolbox", "ODK Collect", "SurveyCTO", "CommCare", "Magpi", "Qualtrics", "FormAssembly"] },
    { title: "Platforms & Systems", items: ["Salesforce", "Google Analytics 4", "Google Sheets", "DHIS2", "NHMIS", "HMIS"] },
    { title: "AI & Emerging Tools", items: ["Claude API integration", "MCP tooling for semantic models", "AI-assisted analysis & reporting"] }
];

const competencies = {
    "Data & BI": [
        "Power BI semantic modelling and DAX",
        "SQL, BigQuery and data model design",
        "Pipeline diagnostics and data quality assurance",
        "Dashboard design and data storytelling",
        "Python automation and AI-assisted workflows",
        "Business case development and cost analysis",
        "Digital data collection (XLSForm, Kobo, SurveyCTO)"
    ],
    "Monitoring, Evaluation & Learning": [
        "MEL frameworks (Theory of Change, logframe, AMELP)",
        "Impact evaluation and baseline/midline/endline design",
        "Data Quality Assessments (DQA)",
        "DHIS2, NHMIS and HMIS data management",
        "Donor reporting (USAID, FCDO, UNICEF, EC)",
        "Capacity building and technical facilitation",
        "Multi-stakeholder and cross-cultural coordination"
    ]
};

const languages = [
    { name: "English", level: "Fluent" },
    { name: "Hausa", level: "Fluent" },
    { name: "Yoruba", level: "Conversational" },
    { name: "Igbo", level: "Conversational" }
];

// Career milestones for the timeline. Dates are confirmed facts only:
// the PL-300 date comes from the Microsoft Learn credential page.
const milestones = [
    { key: "bsc", lane: "education", type: "point", label: "BSc Computer Science", date: "2019-06", when: "2019", note: "Adamawa State University" },
    { key: "pl300", lane: "certification", type: "span", label: "PL-300: Power BI Data Analyst", start: "2024-04", end: "2027-04", note: "Earned 27 Apr 2024 · valid to Apr 2027", url: "https://learn.microsoft.com/api/credentials/share/en-us/DESMONDAMOSBATURE-2888/2D20BEFC3CA24A9E?sharingId" },
    { key: "msc", lane: "education", type: "point", label: "MSc Data Analytics", date: "2026-10", when: "2026", note: "Nexford University (USA)" }
];

// Order is fixed: it sets each category's colour, which never changes with filters.
const categories = [
    { key: "bi", label: "Business Intelligence", color: "var(--series-1)" },
    { key: "ml", label: "Machine Learning", color: "var(--series-2)" },
    { key: "analysis", label: "Python & Analysis", color: "var(--series-3)" },
    { key: "fullstack", label: "Full-Stack Apps", color: "var(--series-4)" }
];

const projects = [
    {
        id: 11,
        title: "Learner Risk Segmentation (MSc Capstone)",
        category: "ml",
        year: 2026,
        date: "2026-10",
        tools: ["Python", "XGBoost", "SHAP", "Fairlearn", "MLflow", "FastAPI", "Streamlit", "Docker"],
        description: "End-to-end early-warning system that predicts course non-completion from behaviour observable by day 30, segments learners by engagement trajectory with K-Means, and ranks a coach caseload under a capacity limit. Fairness is audited rather than assumed: a Fairlearn equal-opportunity gate blocks promotion of any model that fails it. Includes a Prefect + Great Expectations data pipeline, MLflow model registry, SHAP/LIME explanations, a FastAPI prediction service, drift monitoring, and CI/CD. Built on the Open University Learning Analytics Dataset.",
        link: "https://learner-risk-segmentation.streamlit.app",
        repo: "https://github.com/dbature/learner-risk-segmentation"
    },
    {
        id: 10,
        title: "F1 Analytics Dashboard",
        category: "bi",
        year: 2026,
        date: "2026-08",
        tools: ["Power BI", "DAX", "Next.js", "TypeScript", "Vega-Lite", "Vercel"],
        description: "Formula 1 analytics platform serving a Power BI semantic model to the open web, with no Microsoft account or Power BI license needed to view it. Next.js App Router queries the model server-side through a service principal and a fixed, allowlisted query API, so the browser never touches Power BI or sends raw DAX. Includes driver and constructor standings, race calendar, head-to-head comparison, and multi-season trend analysis.",
        link: "https://f1dashboard.nexdataconsulting.ng",
        repo: "https://github.com/dbature/F1_Dashboard"
    },
    {
        id: 13,
        title: "Breast Cancer Diagnosis with an Artificial Neural Network",
        category: "ml",
        year: 2026,
        date: "2026-07",
        tools: ["Python", "TensorFlow", "Keras", "Scikit-learn"],
        description: "TensorFlow/Keras neural network that classifies breast masses as malignant or benign from 30 cell-nucleus features, designed as a triage aid that flags likely malignant cases for priority review. Compares a baseline network against an improved model with dropout and L2 regularization, evaluated on accuracy, precision, recall, F1, ROC-AUC and confusion matrices, with a full unit test suite.",
        link: "https://github.com/dbature/ANN_BreastCancer_App"
    },
    {
        id: 14,
        title: "Lymphoma Gene Expression Clustering (K-Means)",
        category: "ml",
        year: 2026,
        date: "2026-07",
        tools: ["Python", "NumPy", "K-Means", "PCA", "Matplotlib"],
        description: "Unsupervised clustering of diffuse large B-cell lymphoma tumor samples by RNA-Seq gene expression, using data pulled directly from the NCI Genomic Data Commons API. K-Means (with k-means++ initialization), PCA and silhouette scoring are implemented from scratch in NumPy and covered by 22 unit tests.",
        link: "https://github.com/dbature/K-Means-Python-Application"
    },
    {
        id: 8,
        title: "ProfitPro: Sales & Inventory Management System",
        category: "fullstack",
        year: 2025,
        date: "2025-10",
        tools: ["Next.js", "TypeScript", "Supabase", "React", "Tailwind CSS"],
        description: "Full-stack web application streamlining sales tracking and inventory management for Nigerian businesses. Features real-time sales tracking with automatic inventory updates, role-based access control for admins and sales agents, a profit analytics dashboard, and mobile-responsive design.",
        link: "https://profitpro.vercel.app",
        repo: "https://github.com/dbature/profitpro"
    },
    {
        id: 9,
        title: "Personal Portfolio Website",
        category: "fullstack",
        year: 2025,
        date: "2025-10",
        tools: ["HTML", "CSS", "JavaScript", "Vercel"],
        description: "This site: a portfolio designed as an interactive analytics report, with hand-built SVG visuals, cross-filtering, slicers and drill-through, written in vanilla JavaScript and deployed on Vercel.",
        link: "https://desbature.vercel.app",
        repo: "https://github.com/dbature/desbature"
    },
    {
        id: 3,
        title: "Global Data Science Job Market Analysis",
        category: "analysis",
        year: 2025,
        date: "2025-09",
        tools: ["Python", "Pandas", "Matplotlib", "Seaborn"],
        description: "In-depth analysis of the global data science job market, exploring salary trends, required skills, geographic distribution, and industry demands.",
        link: "https://colab.research.google.com/drive/1lmth1wgBCOlzjLoc-HXr2dVNNhPVY2i1?usp=sharing",
        repo: "https://github.com/dbature/-DataScience-Jobs-Market-Analysis"
    },
    {
        id: 1,
        title: "Student Performance & Well-Being Analysis",
        category: "bi",
        year: 2025,
        tools: ["Power BI", "Power Query", "DAX"],
        description: "Dashboard analyzing student performance metrics and well-being indicators, tracking academic progress, attendance patterns, and student wellness factors to support data-driven educational decisions.",
        link: "https://app.powerbi.com/view?r=eyJrIjoiOGZjY2ExMmEtNGQ4Yi00NzM3LThhY2YtMmEwYzFlNzQ4YzljIiwidCI6Ijg2MjZhNDc3LTk1YjctNDVhMi1hNjNlLWFkY2M1Mjk3ODlkYiIsImMiOjN9"
    },
    {
        id: 4,
        title: "Employee Retention & Workforce Analysis",
        category: "bi",
        year: 2025,
        tools: ["Power BI", "Power Query", "DAX"],
        description: "Workforce analytics dashboard identifying the factors behind employee retention: turnover rates, satisfaction scores and departmental trends, with actionable insights for HR decision-making.",
        link: "https://app.powerbi.com/view?r=eyJrIjoiYTI4YzZiYTEtNWI2Zi00YmFmLTlhZjAtNjZiNWFmY2M1OTg5IiwidCI6Ijg2MjZhNDc3LTk1YjctNDVhMi1hNjNlLWFkY2M1Mjk3ODlkYiIsImMiOjN9"
    },
    {
        id: 5,
        title: "Thriving Child Social Media Analysis",
        category: "bi",
        year: 2025,
        tools: ["Power BI", "Power Query", "DAX"],
        description: "Dashboard examining social media engagement patterns and their relationship with child development and well-being, visualizing usage statistics, content interactions and developmental outcomes.",
        link: "https://app.powerbi.com/view?r=eyJrIjoiM2UyZjgwMWEtOGY5Yy00NGY4LThjOGYtMmQ2YjliNzQzYTM3IiwidCI6Ijg2MjZhNDc3LTk1YjctNDVhMi1hNjNlLWFkY2M1Mjk3ODlkYiIsImMiOjN9"
    },
    {
        id: 2,
        title: "Breast Cancer Prediction with PCA & Logistic Regression",
        category: "ml",
        year: 2024,
        date: "2024-10",
        tools: ["Python", "Scikit-learn", "PCA", "Logistic Regression"],
        description: "Breast cancer classifier using Principal Component Analysis for dimensionality reduction and logistic regression for classification, distinguishing malignant from benign tumors.",
        link: "https://colab.research.google.com/drive/1AHS96fDz1qzXMXVUvy2VATs2KU7XJeix?usp=sharing",
        repo: "https://github.com/dbature/Principal-Component-Analysis"
    },
    {
        id: 16,
        title: "Fashion MNIST Image Classification with a CNN",
        category: "ml",
        year: 2024,
        date: "2024-10",
        tools: ["Python", "TensorFlow", "Keras", "CNN"],
        description: "Convolutional neural network that classifies 70,000 grayscale clothing images into 10 categories, covering preprocessing, a two-layer convolutional architecture with max-pooling, and visualized predictions.",
        link: "https://github.com/dbature/Module-6-Assignment-Fashion-MNIST-Classification"
    },
    {
        id: 7,
        title: "Netflix Data Analysis",
        category: "analysis",
        year: 2024,
        date: "2024-10",
        tools: ["Python", "Pandas", "Matplotlib"],
        description: "Exploratory analysis of the Netflix content library by genre, country, release year and rating, identifying trends in content production and streaming strategy.",
        link: "https://colab.research.google.com/drive/1OW4gys_iFjME9T4KBNtl7AwgVdaNMFJe?usp=sharing",
        repo: "https://github.com/dbature/Netflix-Data-Visualization"
    },
    {
        id: 15,
        title: "Healthcare Product Launch: Income & Spending Analysis",
        category: "fullstack",
        year: 2024,
        date: "2024-10",
        tools: ["Python", "Flask", "MongoDB", "Pandas"],
        description: "Flask web application that collects survey data on income and household spending into MongoDB, paired with a Jupyter analysis of the collected data to inform the launch of a new healthcare product.",
        link: "https://github.com/dbature/Flask-Healthcare-Application"
    },
    {
        id: 17,
        title: "Insurance Policy Management System",
        category: "analysis",
        year: 2024,
        date: "2024-10",
        tools: ["Python", "OOP"],
        description: "Object-oriented Python system for an insurance company to manage policyholders, products and payments, including suspensions, reminders and late-payment penalties.",
        link: "https://github.com/dbature/Policy-Management-System"
    }
];
