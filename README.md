# Automated Quiz Engine

A complete full-stack web application designed for creating, taking, and managing quizzes, and generating PDF certificates for passing attempts.

## Features
- Role-based Dashboard (Admin, Instructor, Student)
- Custom Vanilla CSS Design System with Glassmorphism
- Secure Auth (Express Session, bcryptjs)
- Server-side PDF Certification Generation (PDFKit)
- Exam/Quiz taking UI with timer
- Public verification of generated certificates
- CSV Export of attempt history for instructors

## Instructions

1. Start XAMPP (Apache + MySQL)
2. Create a database `quiz_cert_engine` and run `database/schema.sql` in phpMyAdmin.
3. Configure `.env` if your database credentials differ (default is user `root` with no password).
4. Run `npm install`
5. Run `npm run dev`
6. Visit http://localhost:3000

Login with:
- **Email:** `admin@quiz.com`
- **Password:** `Admin@123`
