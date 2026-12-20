package com.marvellous.MarvellousFullStackPortal.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
public class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank(message = "Title is required")
    private String title;
    @Column(length = 1000)
    private String description;
    private String instructor;
    private String icon = "💻";
    @Min(value = 1, message = "Duration must be at least 1 week")
    private int durationWeeks = 4;
    @Min(value = 0, message = "Fee cannot be negative")
    private int fee = 0;
    private String level = "Beginner";

    public Course() {}
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String v) { this.title = v; }
    public String getDescription() { return description; }
    public void setDescription(String v) { this.description = v; }
    public String getInstructor() { return instructor; }
    public void setInstructor(String v) { this.instructor = v; }
    public String getIcon() { return icon; }
    public void setIcon(String v) { this.icon = v; }
    public int getDurationWeeks() { return durationWeeks; }
    public void setDurationWeeks(int v) { this.durationWeeks = v; }
    public int getFee() { return fee; }
    public void setFee(int v) { this.fee = v; }
    public String getLevel() { return level; }
    public void setLevel(String v) { this.level = v; }
}
