package com.marvellous.MarvellousFullStackPortal.controller;

import com.marvellous.MarvellousFullStackPortal.model.*;
import com.marvellous.MarvellousFullStackPortal.repository.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final StudentRepository students; private final CourseRepository courses; private final EnrollmentRepository enrollments;
    public DashboardController(StudentRepository s, CourseRepository c, EnrollmentRepository e) { students = s; courses = c; enrollments = e; }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        List<Enrollment> all = enrollments.findAll();
        long revenue = all.stream().mapToLong(e -> e.getCourse().getFee()).sum();
        double avg = all.stream().mapToInt(Enrollment::getProgress).average().orElse(0);
        long completed = all.stream().filter(e -> e.getProgress() >= 100).count();

        Map<String, Long> perCourse = new LinkedHashMap<>();
        for (Course c : courses.findAll()) perCourse.put(c.getTitle(), enrollments.countByCourseId(c.getId()));

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("students", students.count());
        m.put("courses", courses.count());
        m.put("enrollments", all.size());
        m.put("revenue", revenue);
        m.put("avgProgress", Math.round(avg));
        m.put("completed", completed);
        m.put("perCourse", perCourse);
        return m;
    }
}
