-- Seed admin user for quince_invitados
-- NOTE: This file contains a placeholder bcrypt hash. Prefer using the Node seed script
-- at ../scripts/seedAdmin.js which will hash a password and insert the user safely.

INSERT INTO users (id, email, password_hash, full_name, is_admin)
VALUES (
  UUID(),
  'admin@local',
  '$2b$10$C0mPleteExampleHashReplaceMe0000000000000000000000',
  'Admin User',
  1
);

-- Replace the hash above with a real bcrypt hash, or run:
-- node ../scripts/seedAdmin.js admin@local StrongPassword123 "Admin User"
