-- Seed content carried over from the code seeds / Supabase migrations.
-- Idempotent: safe to re-run; existing rows are left untouched.

INSERT OR IGNORE INTO work_projects (id, slug, title, description, presentation, image_url, image_alt, tags, published, sort_order, created_at, updated_at) VALUES
  ('20000000-0000-0000-0000-000000000001', 'couponz-souq', 'Couponz Souq', '', '', '/imgs/sc.jpg', 'Couponz Souq mobile app', '["UI Design","Mobile App"]', 1, 0, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z'),
  ('20000000-0000-0000-0000-000000000002', 'tracker-3arbya', 'Tracker 3arbya', '', '', '/imgs/t3.jpg', 'Tracker 3arbya mobile app', '["Case Study","UX Design","UI Design","Mobile App"]', 1, 1, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z'),
  ('20000000-0000-0000-0000-000000000003', 'tia-jewelry', 'Tia Jewelry', '', '', '/imgs/tia.jpg', 'Tia Jewelry website', '["UX Design","UI Design","Website"]', 1, 2, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z'),
  ('20000000-0000-0000-0000-000000000004', 'dal', 'Dal', '', '', '/imgs/dal.jpg', 'Dal mobile app', '["Case Study","UX Design","UI Design"]', 1, 3, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z'),
  ('20000000-0000-0000-0000-000000000005', 'shipin', 'Shipin', '', '', '/imgs/shipin.jpg', 'Shipin mobile app', '["Case Study","UX Design","Mobile App"]', 1, 4, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z');

INSERT OR IGNORE INTO testimonials (id, comment, reviewer_name, reviewer_title, country, published, sort_order, created_at, updated_at) VALUES
  ('50000000-0000-0000-0000-000000000001', 'Islam created a professional, tailor-made design. His creativity and communication are excellent. I really recommend working with him.', 'Matt G.', '', 'Poland', 1, 0, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z'),
  ('50000000-0000-0000-0000-000000000002', 'I really enjoyed working with Islam. He addressed my requirements carefully and was very attentive to my requests.', 'Mehrdad D.', '', 'Australia', 1, 1, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z'),
  ('50000000-0000-0000-0000-000000000003', 'He was super helpful, professional, and delivered beautiful, elegant designs right on target.', 'Cameron F.', '', 'Mexico', 1, 2, '2026-11-11T12:32:40.000Z', '2026-11-11T12:32:40.000Z');

INSERT OR IGNORE INTO about_profile (id, brief, updated_at) VALUES (1, 'A product designer with a background in graphic design and the ability to write HTML, CSS, and JavaScript. Currently a Design Engineer at Dreamy in Al Khobar, Saudi Arabia, with UI/UX training at the Information Technology Institute and experience across freelance and full-time design roles.', '2026-11-11T12:32:40.000Z');

INSERT OR IGNORE INTO about_skills (id, name, sort_order, updated_at) VALUES
  ('30000000-0000-0000-0000-000000000001', 'Agile', 0, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000002', 'Design Thinking', 1, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000003', 'Competitive Analysis', 2, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000004', 'Heuristic Evaluation', 3, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000005', 'User Research', 4, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000006', 'Usability Testing', 5, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000007', 'Card Sorting', 6, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000008', 'Wireframing', 7, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000009', 'Design Systems', 8, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000010', 'Visual Design', 9, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000011', 'Prototyping', 10, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000012', 'Mockups', 11, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000013', 'User Flows', 12, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000014', 'Sitemaps', 13, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000015', 'Figma', 14, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000016', 'Adobe XD', 15, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000017', 'Photoshop', 16, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000018', 'HTML', 17, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000019', 'CSS', 18, '2026-11-11T12:32:40.000Z'),
  ('30000000-0000-0000-0000-000000000020', 'JavaScript', 19, '2026-11-11T12:32:40.000Z');

INSERT OR IGNORE INTO about_work_history (id, title, company, start_month, end_month, skills, updated_at) VALUES
  ('40000000-0000-0000-0000-000000000001', 'Design Engineer', 'Dreamy', '2025-03-01', NULL, '[]', '2026-11-11T12:32:40.000Z'),
  ('40000000-0000-0000-0000-000000000002', 'UI Designer', 'MD Soft', '2024-09-01', '2025-03-01', '["User Interface Prototyping","User Experience (UX)"]', '2026-11-11T12:32:40.000Z'),
  ('40000000-0000-0000-0000-000000000003', 'UI/UX Designer', 'Iraq Soft', '2023-04-01', '2024-09-01', '[]', '2026-11-11T12:32:40.000Z'),
  ('40000000-0000-0000-0000-000000000004', 'Freelance Product Designer', 'Self-employed', '2023-03-01', '2023-04-01', '["UX Research","User Interface Design"]', '2026-11-11T12:32:40.000Z'),
  ('40000000-0000-0000-0000-000000000005', 'UI/UX Design Intern', 'Information Technology Institute (ITI)', '2022-11-01', '2023-03-01', '[]', '2026-11-11T12:32:40.000Z'),
  ('40000000-0000-0000-0000-000000000006', 'Graphic Designer', 'Freelancer.com', '2017-01-01', '2019-01-01', '["Adobe Photoshop","Logo Design"]', '2026-11-11T12:32:40.000Z');

