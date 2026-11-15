import type { Experience } from '../experience-timeline'

export const seedBrief = "A product designer with a background in graphic design and the ability to write HTML, CSS, and JavaScript. Currently a Design Engineer at Dreamy in Al Khobar, Saudi Arabia, with UI/UX training at the Information Technology Institute and experience across freelance and full-time design roles."

export const seedSkills = ['Agile', 'Design Thinking', 'Competitive Analysis', 'Heuristic Evaluation', 'User Research', 'Usability Testing', 'Card Sorting', 'Wireframing', 'Design Systems', 'Visual Design', 'Prototyping', 'Mockups', 'User Flows', 'Sitemaps', 'Figma', 'Adobe XD', 'Photoshop', 'HTML', 'CSS', 'JavaScript']

// Transcribed from the LinkedIn Experience screenshot supplied by the owner.
// Keep date ranges rather than duration totals, which become stale.
export const seedHistory: Experience[] = [
  {
    title: 'Design Engineer',
    company: 'Dreamy',
    start: '2025-03',
    end: null,
    current: true,
    skills: [],
  },
  {
    title: 'UI Designer',
    company: 'MD Soft',
    start: '2024-09',
    end: '2025-03',
    current: false,
    skills: ['User Interface Prototyping', 'User Experience (UX)'],
  },
  {
    title: 'UI/UX Designer',
    company: 'Iraq Soft',
    start: '2023-04',
    end: '2024-09',
    current: false,
    skills: [],
  },
  {
    title: 'Freelance Product Designer',
    company: 'Self-employed',
    start: '2023-03',
    end: '2023-04',
    current: false,
    skills: ['UX Research', 'User Interface Design'],
  },
  {
    title: 'UI/UX Design Intern',
    company: 'Information Technology Institute (ITI)',
    start: '2022-11',
    end: '2023-03',
    current: false,
    skills: [],
  },
  {
    title: 'Graphic Designer',
    company: 'Freelancer.com',
    start: '2017-01',
    end: '2019-01',
    current: false,
    skills: ['Adobe Photoshop', 'Logo Design'],
  },
]
