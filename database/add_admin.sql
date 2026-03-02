USE quiz_cert_engine;

-- Adding a new Admin User (password is 'Password123' hashed using bcrypt 10 rounds)
INSERT INTO users (full_name, email, password, role) 
VALUES ('New Admin', 'newadmin@quiz.com', '$2a$10$wE/.7S.M.vJ9v.qCXZ3Z/eBwD.V//0o4bH8xZ8J7yGjD3U4Z2hHzi', 'admin');
