package com.marvellous.MarvellousFullStackPortal.controller;

import com.marvellous.MarvellousFullStackPortal.model.*;
import com.marvellous.MarvellousFullStackPortal.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {
    private final EnrollmentRepository repo; private final StudentRepository students; private final CourseRepository courses;
    public EnrollmentController(EnrollmentRepository r, StudentRepository s, CourseRepository c) { repo = r; students = s; courses = c; }

    @GetMapping public List<Enrollment> all() { return repo.findAll(); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Enrollment enroll(@RequestBody Map<String, Long> body) {
        Long sid = body.get("studentId"), cid = body.get("courseId");
        if (sid == null || cid == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a student and a course");
        Student s = students.findById(sid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        Course c = courses.findById(cid).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
        if (repo.existsByStudentIdAndCourseId(sid, cid))
            throw new ResponseStatusException(HttpStatus.CONFLICT, s.getName() + " is already enrolled in " + c.getTitle());
        Enrollment e = new Enrollment(); e.setStudent(s); e.setCourse(c);
        return repo.save(e);
    }

    @PutMapping("/{id}/progress")
    public Enrollment progress(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Enrollment e = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found"));
        e.setProgress(body.getOrDefault("progress", e.getProgress()));
        return repo.save(e);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found");
        repo.deleteById(id);
    }
}
