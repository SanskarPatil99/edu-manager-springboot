# Marvellous Full Stack Portal

Spring Boot 3 (Java 17+) REST backend + animated vanilla HTML/CSS/JS frontend.
Manage students, courses, enrollments and announcements from a modern dashboard.

## Run it
```bash
mvn spring-boot:run        # or run MarvellousFullStackPortalApplication in your IDE
```
Open http://localhost:8080

**Demo login:** `admin@marvellous.com` / `admin123`  (or create your own account on the login page)

The H2 database is stored in `./data/` so your records survive restarts.
Dev database console: http://localhost:8080/h2-console  (JDBC URL `jdbc:h2:file:./data/marvellous`, user `sa`, empty password).
Delete the `data/` folder to reset to the demo data.

## Pages
| URL | What |
|---|---|
| `/` | Animated landing page |
| `/login.html` | Sign in / create account |
| `/app.html` | Dashboard, Students, Courses, Enrollments, Notice board |

## REST API (all except auth need a logged-in session)
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Auth (session cookie, BCrypt hashes) |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/students` | List / create |
| PUT/DELETE | `/api/students/{id}` | Update / delete |
| GET/POST | `/api/courses` | List (with enrolled count) / create |
| PUT/DELETE | `/api/courses/{id}` | Update / delete |
| GET/POST | `/api/enrollments` | List / enroll `{studentId, courseId}` |
| PUT | `/api/enrollments/{id}/progress` | `{progress: 0-100}` |
| DELETE | `/api/enrollments/{id}` | Remove |
| GET/POST/DELETE | `/api/announcements` | Notice board |
| GET | `/api/dashboard/stats` | Totals, revenue, per-course counts |

## Use MySQL instead of H2
Add `mysql-connector-j` to `pom.xml`, then uncomment the MySQL block in `application.properties`.

## Project layout
```
src/main/java/com/marvellous/MarvellousFullStackPortal/
  MarvellousFullStackPortalApplication.java   (your original class)
  model/ repository/ controller/ config/
src/main/resources/
  application.properties
  static/  index.html  login.html  app.html  css/style.css  js/common.js  js/app.js
```
