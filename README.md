<p align="center">
  <img src="./assets/mt-hero.svg" width="100%" alt="Mohammed Taha — Software Developer & Creative Technologist" />
</p>

<p align="center">
  <a href="#01--about">About</a> ·
  <a href="#02--development-activity">Activity</a> ·
  <a href="#03--projects">Projects</a> ·
  <a href="#04--skills--technologies">Skills &amp; Technologies</a> ·
  <a href="#05--education--experience">Education &amp; Experience</a> ·
  <a href="#06--contact">Contact</a>
</p>

---

## 01 / About

<table>
  <tr>
    <td width="64%" valign="middle">
      <h3>Creative <em>engineering.</em></h3>
      <p>I build software for the desktop and the web. With <strong>GymStack</strong>, I work on how a gym runs offline. With <strong>ThreadHub</strong>, I explore how people follow a conversation as it branches.</p>
      <p>Outside development, I work with photography and video, from color in Lightroom to editing in DaVinci Resolve.</p>
      <p><strong>BCA · Third Year · Bhawanipur Global Campus</strong></p>
    </td>
    <td width="36%" align="center" valign="middle">
      <img src="./site/public/art/layers.svg" width="280" alt="" />
    </td>
  </tr>
</table>

---

<a id="development-activity"></a>

## 02 / Development activity.

<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/activity-dark-static.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/activity-light-static.svg">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/activity-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/activity-light.svg">
  <img src="https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/activity-dark-static.svg" width="100%" alt="Public GitHub contributions, active days, longest streak and busiest day over the past year.">
</picture>

[Explore the calendar](https://taha-67.github.io/Taha-67/#activity) · [Public snapshot](https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/data/contributions.json) · [Static view](https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/activity-dark-static.svg)

---

<a id="projects"></a>

## 03 / Projects

<h3>
  <img src="./site/public/art/gymstack-mark.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  GymStack
</h3>
<p><sub>Java · JavaFX · SQLite</sub></p>
<p align="center">
  <img src="./site/public/art/gymstack-dashboard.webp" width="640" alt="GymStack desktop dashboard showing membership and revenue summaries" />
</p>
<p>An offline-first desktop application for managing gym memberships, renewals, fees, and local workspaces.</p>
<p>
  <a href="https://github.com/Taha-67/GymStack"><strong>Source</strong></a> ·
  <a href="https://taha-67.github.io/GymStack/demo/">Browser demo</a> ·
  <a href="https://github.com/Taha-67/GymStack/releases/tag/v2.0.0">v2.0.0</a> ·
  <a href="https://taha-67.github.io/GymStack/">Site</a>
</p>
<details>
  <summary><strong>Inside the workspace</strong></summary>
  <p>Member records stay on the device. The native workspace supports encryption, key recovery, and migration. Release notes for <code>v2.0.0</code> report five target CI builds (Windows x64, macOS Intel/Apple Silicon, Linux x64/ARM64) and native Windows 11 x64 verification; application signing and notarization remain deferred.</p>
  <p><sub>The browser demo uses fictional local data and does not represent the encrypted native workspace.</sub></p>
  <p align="center">
    <img src="./site/public/art/workspace.svg" width="420" alt="GymStack writes to an encrypted local workspace with a separate recovery path" />
  </p>
</details>

<h3>
  <img src="./site/public/art/threadhub-mark.svg" width="24" height="24" align="absmiddle" alt="" />&nbsp;
  ThreadHub
</h3>
<p><sub>PHP 8.3 · PDO · MariaDB · JavaScript</sub></p>
<p align="center">
  <img src="./site/public/art/threadhub.webp" width="640" alt="ThreadHub community feed showing discussions grouped by category" />
</p>
<p>A community discussion platform with nested Chikari threads, command search, and reputation workflows.</p>
<p>
  <a href="https://github.com/Taha-67/ThreadHub"><strong>Source</strong></a> ·
  <a href="https://threadhub.alwaysdata.net/">Live forum</a> ·
  <a href="https://github.com/Taha-67/ThreadHub/releases/tag/v2.0.0">v2.0.0</a> ·
  <a href="https://taha-67.github.io/ThreadHub/">Preview</a>
</p>
<details>
  <summary><strong>Inside a discussion</strong></summary>
  <p>Each reply keeps a link to its parent; when a parent is removed, replies beneath it keep their place in the conversation. Built on 16 normalized InnoDB tables with Argon2id password hashing, CSRF protection, and automated unit, integration, and HTTP checks.</p>
  <p><sub>The GitHub Pages preview is a simulated local-state demo and stays available if the external PHP host is offline.</sub></p>
  <p align="center">
    <img src="./site/public/art/replies.svg" width="420" alt="Two branches under a discussion, with a reply preserved below a removed parent" />
  </p>
</details>

### Upstream open-source contribution · GymMane

Contributed optional detailed muscle tracking to <a href="https://github.com/InlitX/GymMane"><strong>InlitX/GymMane</strong></a> (fork: <a href="https://github.com/Taha-67/GymMane">Taha-67/GymMane</a>), keeping existing muscle totals, workout history, categories, and body-map behavior intact.

- **Issue [#442](https://github.com/InlitX/GymMane/issues/442)** — closed; design accepted and assigned to `Taha-67`.
- **Merged PR [#590](https://github.com/InlitX/GymMane/pull/590)** — merged 14 December 2026 (`154` selectable targets, `419` reviewed catalogue defaults, multiple tags/custom labels). [Maintainer acknowledgement](https://github.com/InlitX/GymMane/pull/590#issuecomment-7712916131).
- **Release [v2.9.0](https://github.com/InlitX/GymMane/releases/tag/v2.9.0)** — published 15 December 2026; credits `@Taha-67`, `#442`, and `#590` in the official release notes.
- **PR verification results** <em>(not cumulative product metrics)</em>: `1,502` regression tests passed (`6` skipped, `0` failed), `110` focused integration tests passed, `16` standalone sync tests passed, static analysis clean. Two-device sync, live Wear transfer, and spoken TalkBack were unverified.

---

<a id="skills--technologies"></a>

## 04 / Skills & Technologies

<details>
  <summary><strong>Programming Languages</strong> — <sub>Java · PHP · Dart · SQL · JavaScript</sub></summary>
  <p>Java powers GymStack, PHP handles ThreadHub server requests, and Dart supports the GymMane contribution. Coursework foundations also cover C, C++, and Python.</p>
</details>

<details>
  <summary><strong>Web Development</strong> — <sub>HTML · CSS · JavaScript</sub></summary>
  <p>Browser-native interfaces for ThreadHub discussions, nested replies, and static web sites.</p>
</details>

<details>
  <summary><strong>Software Development</strong> — <sub>JavaFX · Flutter</sub></summary>
  <p>Offline-first desktop workflows in GymStack and mobile muscle tracking in GymMane.</p>
</details>

<details>
  <summary><strong>Databases</strong> — <sub>SQLite · MariaDB · SQL</sub></summary>
  <p>Encrypted local storage for GymStack and 16 normalized InnoDB tables via PDO for ThreadHub.</p>
</details>

<details>
  <summary><strong>Design &amp; Creative Software</strong> — <sub>Lightroom · DaVinci Resolve</sub></summary>
  <p>Color grading, photography, and video editing.</p>
</details>

<details>
  <summary><strong>AI &amp; Automation</strong> — <sub>Codex · Antigravity · MCP</sub></summary>
  <p>Practical development workflow tools for engineering and browser-assisted verification.</p>
</details>

<details>
  <summary><strong>Development Tools</strong> — <sub>Git · GitHub · GitHub Actions · Playwright</sub></summary>
  <p>Source control with SSH-signed commits, open-source collaboration, automation, and browser verification.</p>
</details>

<details>
  <summary><strong>Computer Science</strong> — <sub>OOP · Data structures · DBMS</sub></summary>
  <p>Applied in desktop application architecture, relational schemas, and nested discussion trees.</p>
</details>

---

<a id="education--experience"></a>

## 05 / Education & Experience

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Education</h3>
      <p><strong>Bachelor of Computer Applications (BCA)</strong></p>
      <p><sub>Bhawanipur Global Campus · Third Year</sub></p>
    </td>
    <td width="50%" valign="top">
      <h3>Experience</h3>
      <p><strong>Independent software development</strong></p>
      <p><sub><a href="#03--projects">GymStack and ThreadHub</a></sub></p>
      <p><strong>Open-source contribution</strong></p>
      <p><sub><a href="https://github.com/InlitX/GymMane/releases/tag/v2.9.0">InlitX/GymMane · Issue #442, PR #590 &amp; v2.9.0</a></sub></p>
    </td>
  </tr>
</table>

---

<a id="contact"></a>

## 06 / Contact

<table>
  <tr>
    <td width="33%" align="center">
      <strong>Email</strong><br />
      <a href="mailto:07md.taha07@gmail.com">07md.taha07@gmail.com</a>
    </td>
    <td width="33%" align="center">
      <strong>GitHub</strong><br />
      <a href="https://github.com/Taha-67">github.com/Taha-67</a>
    </td>
    <td width="33%" align="center">
      <strong>Instagram</strong><br />
      <a href="https://www.instagram.com/__taha88__/">@__taha88__</a>
    </td>
  </tr>
  <tr>
    <td colspan="3" align="center">
      <strong>Portfolio &amp; Résumé</strong> · <a href="https://taha-67.github.io/Taha-67/">taha-67.github.io/Taha-67</a>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./site/public/art/mt.webp" width="44" height="44" alt="MT" /><br />
  <sub><strong>Mohammed Taha</strong> · 2026</sub>
</p>
