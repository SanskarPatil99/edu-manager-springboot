package com.marvellous.MarvellousFullStackPortal.repository;
import com.marvellous.MarvellousFullStackPortal.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmailIgnoreCase(String email);
}
