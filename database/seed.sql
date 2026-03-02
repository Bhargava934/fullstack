USE quiz_cert_engine;

-- Create a Web Development Quiz (published by Super Admin)
INSERT INTO quizzes (title, description, time_limit, passing_score, created_by, is_published) 
VALUES ('Full Stack Web Development Foundations', 'Test your knowledge on HTML, CSS, JavaScript, and Node.js. This 10-question quiz covers the fundamentals of modern web development.', 20, 70, (SELECT id FROM users WHERE email='admin@quiz.com'), TRUE);

-- Get the newly inserted quiz ID
SET @quizId = LAST_INSERT_ID();

-- Question 1
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'Which of the following describes the role of CSS in web development?');
SET @q1Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q1Id, 'To structure the content of the webpage', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q1Id, 'To style and visually format the webpage elements', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q1Id, 'To manage server-side logic and database operations', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q1Id, 'To define the interactive behavior of the website', FALSE);

-- Question 2
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'In JavaScript, which keyword is used to declare a variable that cannot be reassigned?');
SET @q2Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q2Id, 'var', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q2Id, 'let', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q2Id, 'const', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q2Id, 'static', FALSE);

-- Question 3
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'What does the "M" in the acronym "MERN" stack stand for?');
SET @q3Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q3Id, 'MySQL', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q3Id, 'MongoDB', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q3Id, 'ExpressJS', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q3Id, 'MobX', FALSE);

-- Question 4
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'Which HTTP method is typically used to create a new resource on the server?');
SET @q4Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q4Id, 'GET', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q4Id, 'PUT', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q4Id, 'DELETE', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q4Id, 'POST', TRUE);

-- Question 5
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'Which of the following is NOT a valid relational database?');
SET @q5Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q5Id, 'PostgreSQL', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q5Id, 'MySQL', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q5Id, 'Redis', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q5Id, 'Oracle', FALSE);

-- Question 6
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'What is the purpose of the Node.js package manager (npm)?');
SET @q6Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q6Id, 'To compile Java code', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q6Id, 'To manage and install project dependencies', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q6Id, 'To run CSS preprocessors natively', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q6Id, 'To establish a connection to a database', FALSE);

-- Question 7
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'Which concept refers to a function being passed as an argument to another function in JavaScript?');
SET @q7Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q7Id, 'Closure', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q7Id, 'Promise', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q7Id, 'Callback', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q7Id, 'Hoisting', FALSE);

-- Question 8
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'What is the standard data format commonly used for transmitting asynchronous data in modern web APIs?');
SET @q8Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q8Id, 'XML', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q8Id, 'JSON', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q8Id, 'YAML', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q8Id, 'CSV', FALSE);

-- Question 9
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'Which Express middleware is typically used to parse incoming JSON payloads?');
SET @q9Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q9Id, 'express.json()', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q9Id, 'express.payload()', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q9Id, 'body.parse()', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q9Id, 'json.parse()', FALSE);

-- Question 10
INSERT INTO questions (quiz_id, question_text) VALUES (@quizId, 'Which HTML5 semantic tag should primarily be used to display an isolated, independent piece of content, such as a blog post or news item?');
SET @q10Id = LAST_INSERT_ID();
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q10Id, '<div>', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q10Id, '<section>', FALSE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q10Id, '<article>', TRUE);
INSERT INTO options (question_id, option_text, is_correct) VALUES (@q10Id, '<aside>', FALSE);
