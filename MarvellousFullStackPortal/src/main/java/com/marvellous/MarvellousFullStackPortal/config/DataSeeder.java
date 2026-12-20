package com.marvellous.MarvellousFullStackPortal.config;

import com.marvellous.MarvellousFullStackPortal.model.*;
import com.marvellous.MarvellousFullStackPortal.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

/** Inserts demo data the first time the app runs. */
@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository users; private final StudentRepository students;
    private final CourseRepository courses; private final EnrollmentRepository enrollments;
    private final AnnouncementRepository announcements; private final PasswordEncoder encoder;

    public DataSeeder(UserRepository u, StudentRepository s, CourseRepository c, EnrollmentRepository e,
                      AnnouncementRepository a, PasswordEncoder p) {
        users = u; students = s; courses = c; enrollments = e; announcements = a; encoder = p;
    }

    @Override
    public void run(String... args) {
        if (users.count() == 0) {
            users.save(new User("Portal Admin", "admin@marvellous.com", encoder.encode("admin123"), "ADMIN"));
        }
        if (courses.count() > 0) return;

        Course java = course("Core Java Mastery", "OOP, collections, streams and multithreading from scratch.", "Piyush Khairnar", "☕", 8, 7999, "Beginner");
        Course spring = course("Spring Boot Full Stack", "Build REST APIs, JPA, security and ship real projects.", "Piyush Khairnar", "🌱", 12, 12999, "Intermediate");
        Course dsa = course("Data Structures & Algorithms", "Crack interviews with patterns, problem solving and Java.", "Anita Deshmukh", "🧠", 10, 9999, "Intermediate");
        Course web = course("Modern Web Development", "HTML, CSS, JavaScript and responsive UI design.", "Rohan Patil", "🎨", 6, 5999, "Beginner");
        Course sql = course("SQL & Databases", "MySQL, joins, indexing and database design.", "Anita Deshmukh", "🗄️", 5, 4999, "Beginner");

        Student s1 = student("Aarav Sharma", "aarav@example.com", "9876500001", "Nashik");
        Student s2 = student("Diya Kulkarni", "diya@example.com", "9876500002", "Pune");
        Student s3 = student("Vihaan Joshi", "vihaan@example.com", "9876500003", "Mumbai");
        Student s4 = student("Ananya Patil", "ananya@example.com", "9876500004", "Nashik");
        Student s5 = student("Kabir Mehta", "kabir@example.com", "9876500005", "Nagpur");
        Student s6 = student("Ishita Rao", "ishita@example.com", "9876500006", "Pune");

        enroll(s1, java, 85); enroll(s1, spring, 40); enroll(s2, spring, 65); enroll(s2, web, 100);
        enroll(s3, dsa, 30); enroll(s4, java, 55); enroll(s4, sql, 90); enroll(s5, web, 20);
        enroll(s6, dsa, 75); enroll(s6, sql, 45);

        announce("Spring Boot batch starts Monday", "New weekend batch for Spring Boot Full Stack begins this Monday at 7 PM.", "NEW");
        announce("Mock interview week", "Book your slot for free mock interviews with industry mentors.", "EVENT");
        announce("Holiday notice", "Institute will remain closed on 25th December. Online classes continue.", "INFO");
    }

    private Course course(String t, String d, String i, String icon, int w, int fee, String level) {
        Course c = new Course(); c.setTitle(t); c.setDescription(d); c.setInstructor(i);
        c.setIcon(icon); c.setDurationWeeks(w); c.setFee(fee); c.setLevel(level);
        return courses.save(c);
    }
    private Student student(String n, String e, String p, String city) {
        Student s = new Student(); s.setName(n); s.setEmail(e); s.setPhone(p); s.setCity(city);
        return students.save(s);
    }
    private void enroll(Student s, Course c, int progress) {
        Enrollment e = new Enrollment(); e.setStudent(s); e.setCourse(c); e.setProgress(progress);
        enrollments.save(e);
    }
    private void announce(String t, String m, String tag) {
        Announcement a = new Announcement(); a.setTitle(t); a.setMessage(m); a.setTag(tag);
        a.setCreatedAt(LocalDateTime.now());
        announcements.save(a);
    }
}
