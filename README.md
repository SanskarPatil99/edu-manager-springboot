# 🎓 EduManager — Full Stack Learning Portal

A modern full stack institute management portal built with **Spring Boot** and a hand-crafted animated frontend. Manage students, courses, enrollments, learning progress and announcements from one beautiful dashboard.

![Java](https://img.shields.io/badge/Java-17+-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?logo=springboot)
![JPA](https://img.shields.io/badge/Spring%20Data-JPA-blue)
![Database](https://img.shields.io/badge/Database-H2%20%7C%20MySQL-lightgrey)
![Frontend](https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JS-yellow)

---

## 📸 Screenshots

| Landing page | Login |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Login](docs/screenshots/login.png) |

| Dashboard | Students |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Students](docs/screenshots/students.png) |

| Courses | Enrollments |
|---|---|
| ![Courses](docs/screenshots/courses.png) | ![Enrollments](docs/screenshots/enrollments.png) |

| Light theme | Notice board |
|---|---|
| ![Light](docs/screenshots/light-theme.png) | ![Notice board](docs/screenshots/notice-board.png) |

---

## ✨ Features

- 🔐 **Secure authentication** — register and login with session cookies and BCrypt-hashed passwords
- 🎓 **Student management** — add, edit, search and delete students with validation and duplicate-email protection
- 📚 **Course catalog** — course cards with instructor, level, duration, fee and live enrollment count
- 🧾 **Enrollments** — enroll students in courses and update progress (0–100%) with a slider
- 📊 **Dashboard** — total students, courses, enrollments, revenue, average progress and enrollments per course
- 📣 **Notice board** — publish announcements that appear on the dashboard
- 🌗 **Light and dark theme** — remembered between visits
- 🎨 **Animated UI** — aurora background, typing headline, animated counters, scroll reveal, ripple buttons, toast notifications
- 📱 **Responsive** — works on desktop, tablet and mobile
- 🛡️ **Safe rendering** — user input is escaped to prevent XSS

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.3, Spring Web, Spring Data JPA, Bean Validation |
| Security | HttpSession login, BCrypt (spring-security-crypto) |
| Database | H2 file database (default), MySQL (optional) |
| Frontend | HTML5, CSS3 (glassmorphism, keyframe animations), Vanilla JavaScript (Fetch API) |
| Build tool | Maven |

---

## 🚀 Getting Started

### Prerequisites
- Java 17 or newer
- Maven 3.8+ (or use your IDE's built-in Maven)

### Run the project

```bash
git clone https://github.com/SanskarPatil99/edu-manager-springboot.git
cd edu-manager-springboot
mvn spring-boot:run
```

You can also open the project in IntelliJ IDEA or Eclipse and run `MarvellousFullStackPortalApplication`.

Then open **http://localhost:8080**

### Demo login

| Email | Password |
|---|---|
| `admin@marvellous.com` | `admin123` |

Or create your own account from the login page. Sample students, courses, enrollments and announcements are added automatically on the first run.

> ⚠️ The demo account is for local use only. Change or remove it before deploying anywhere public.

### Change the port

Edit `src/main/resources/application.properties`:

```properties
server.port=8080
```

### Use MySQL instead of H2

1. Add the MySQL driver to `pom.xml`:

```xml
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <scope>runtime</scope>
</dependency>
```

2. Update `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/marvellous_portal?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

### Reset the data

Stop the app and delete the `data/` folder. Demo data is created again on the next start.

---

## 🌐 Pages

| URL | Description |
|---|---|
| `/` | Animated landing page |
| `/login.html` | Sign in or create an account |
| `/app.html` | Dashboard, Students, Courses, Enrollments, Notice board |
| `/h2-console` | H2 database console (development only) |

---

## 📡 REST API

All endpoints except login and register require a logged-in session.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Current user |
| GET | `/api/students` | List students |
| POST | `/api/students` | Create a student |
| PUT | `/api/students/{id}` | Update a student |
| DELETE | `/api/students/{id}` | Delete a student and their enrollments |
| GET | `/api/courses` | List courses with enrolled count |
| POST | `/api/courses` | Create a course |
| PUT | `/api/courses/{id}` | Update a course |
| DELETE | `/api/courses/{id}` | Delete a course and its enrollments |
| GET | `/api/enrollments` | List enrollments |
| POST | `/api/enrollments` | Enroll a student `{ "studentId": 1, "courseId": 2 }` |
| PUT | `/api/enrollments/{id}/progress` | Update progress `{ "progress": 60 }` |
| DELETE | `/api/enrollments/{id}` | Remove an enrollment |
| GET | `/api/announcements` | List announcements |
| POST | `/api/announcements` | Publish an announcement |
| DELETE | `/api/announcements/{id}` | Delete an announcement |
| GET | `/api/dashboard/stats` | Dashboard statistics |

Example:

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"admin@marvellous.com","password":"admin123"}'

curl -b cookies.txt http://localhost:8080/api/students
```

---

## 🗂️ Project Structure

```
src/main/java/com/marvellous/MarvellousFullStackPortal/
├── MarvellousFullStackPortalApplication.java
├── config/          # auth interceptor, web config, error handler, demo data seeder
├── controller/      # REST controllers
├── model/           # JPA entities: User, Student, Course, Enrollment, Announcement
└── repository/      # Spring Data repositories

src/main/resources/
├── application.properties
└── static/
    ├── index.html   # landing page
    ├── login.html   # login and register
    ├── app.html     # dashboard application
    ├── css/style.css
    └── js/          # common.js, app.js
```

---

## 🗃️ Data Model

```
User         (id, fullName, email, passwordHash, role)
Student      (id, name, email, phone, city, status)
Course       (id, title, description, instructor, icon, durationWeeks, fee, level)
Enrollment   (id, student → Student, course → Course, enrolledOn, progress)
Announcement (id, title, message, tag, createdAt)
```

A student can enroll in many courses, and a course can have many students. The pair (student, course) is unique.

---

## 🔮 Future Improvements

- Role-based access (admin, teacher, student)
- JWT authentication
- Pagination and sorting for large tables
- Profile photo upload
- Attendance and certificate generation
- Docker support and cloud deployment

---

## 👤 Author

**Sanskar Patil**
GitHub: [@SanskarPatil99](https://github.com/SanskarPatil99)

---

## 📄 License

This project is licensed under the MIT License.
