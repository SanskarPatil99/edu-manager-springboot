package com.marvellous.MarvellousFullStackPortal.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"}))
public class Enrollment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "student_id")
    private Student student;
    @ManyToOne(optional = false) @JoinColumn(name = "course_id")
    private Course course;
    private LocalDate enrolledOn = LocalDate.now();
    private int progress = 0;

    public Enrollment() {}
    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public void setStudent(Student s) { this.student = s; }
    public Course getCourse() { return course; }
    public void setCourse(Course c) { this.course = c; }
    public LocalDate getEnrolledOn() { return enrolledOn; }
    public void setEnrolledOn(LocalDate d) { this.enrolledOn = d; }
    public int getProgress() { return progress; }
    public void setProgress(int p) { this.progress = Math.max(0, Math.min(100, p)); }
}
