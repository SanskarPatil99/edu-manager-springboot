package com.marvellous.MarvellousFullStackPortal.controller;

import com.marvellous.MarvellousFullStackPortal.model.Student;
import com.marvellous.MarvellousFullStackPortal.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentRepository repo; private final EnrollmentRepository enrollments;
    public StudentController(StudentRepository repo, EnrollmentRepository enrollments) { this.repo = repo; this.enrollments = enrollments; }

    @GetMapping public List<Student> all() { return repo.findAll(); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Student create(@Valid @RequestBody Student s) {
        if (repo.existsByEmailIgnoreCase(s.getEmail()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A student with this email already exists");
        return repo.save(s);
    }

    @PutMapping("/{id}")
    public Student update(@PathVariable Long id, @Valid @RequestBody Student in) {
        Student s = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        s.setName(in.getName()); s.setEmail(in.getEmail()); s.setPhone(in.getPhone());
        s.setCity(in.getCity()); if (in.getStatus() != null) s.setStatus(in.getStatus());
        return repo.save(s);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        enrollments.deleteByStudentId(id);
        repo.deleteById(id);
    }
}
