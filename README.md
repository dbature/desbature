# Desmond Bature: Career Report

Portfolio site for Desmond Bature, Business Intelligence Analyst, designed as an interactive analytics report. Live at [desbature.vercel.app](https://desbature.vercel.app).

## What it does

- **Report pages** in a side navigation: Overview, Experience, Projects, Skills, Credentials, Contact. Each page has its own link (for example `#projects/11` opens a project).
- **Career timeline** with a play button that replays the career month by month while every visual updates.
- **Cross-filtering**: clicking a chart, legend or category pill filters the whole report; the Filters pane adds Category, Year and Tool slicers.
- **Project drill-through** pages, with published Power BI reports embedded live.
- **Three themes** (Executive Dark, Navy & Gold, Classic Light) and a reduced-motion mode.
- **Contact form** sent through EmailJS (see `EMAILJS_SETUP.md`).

## Structure

```
index.html        Report shell and page containers
css/report.css    Themes, layout and visual styles
js/data.js        Data model: profile, experience, projects, skills, credentials
js/charts.js      Hand-built SVG charts (donut, bar, column, timeline) and tweening
js/pages.js       Project gallery, drill-through and contact form
js/report.js      State, filters, cross-filtering, page navigation and load sequence
projects.html     Redirect from the old projects page
og-image.png      Link preview image
```

Everything on the page is calculated from `js/data.js`. To add a project or role, edit that file.

## Running locally

No build step. Open `index.html` in a browser, or serve the folder with any static server. Deployed on Vercel from `main`.
