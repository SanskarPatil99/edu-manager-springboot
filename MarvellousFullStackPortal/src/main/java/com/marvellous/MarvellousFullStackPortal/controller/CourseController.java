package com.marvellous.MarvellousFullStackPortal.controller;

import com.marvellous.MarvellousFullStackPortal.model.Course;
import com.marvellous.MarvellousFullStackPortal.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
@RequestMapping("/api/courses")
public class CourseController {
    private final CourseRepository repo; private final EnrollmentRepository enrollments;
    public CourseController(CourseRepository repo, EnrollmentRepository enrollments) { this.repo = repo; this.enrollments = enrollments; }

    /** Course plus how many students are enrolled. */
    @GetMapping
    public List<Map<String, Object>> all() {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Course c : repo.findAll()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId()); m.put("title", c.getTitle()); m.put("description", c.getDescription());
            m.put("instructor", c.getInstructor()); m.put("icon", c.getIcon());
            m.put("durationWeeks", c.getDurationWeeks()); m.put("fee", c.getFee()); m.put("level", c.getLevel());
            m.put("enrolled", enrollments.countByCourseId(c.getId()));
            out.add(m);
        }
        return out;
    }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Course create(@Valid @RequestBody Course c) { return repo.save(c); }

    @PutMapping("/{id}")
    public Course update(@PathVariable Long id, @Valid @RequestBody Course in) {
        Course c = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
        c.setTitle(in.getTitle()); c.setDescription(in.getDescription()); c.setInstructor(in.getInstructor());
        c.setIcon(in.getIcon()); c.setDurationWeeks(in.getDurationWeeks()); c.setFee(in.getFee()); c.setLevel(in.getLevel());
        return repo.save(c);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        enrollments.deleteByCourseId(id);
        repo.deleteById(id);
    }
}
