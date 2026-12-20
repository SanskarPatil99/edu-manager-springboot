package com.marvellous.MarvellousFullStackPortal.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank(message = "Name is required")
    private String name;
    @Email(message = "Enter a valid email") @NotBlank(message = "Email is required")
    @Column(unique = true)
    private String email;
    private String phone;
    private String city;
    private String status = "ACTIVE";

    public Student() {}
    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String v) { this.name = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getCity() { return city; }
    public void setCity(String v) { this.city = v; }
    public String getStatus() { return status; }
    public void setStatus(String v) { this.status = v; }
}
