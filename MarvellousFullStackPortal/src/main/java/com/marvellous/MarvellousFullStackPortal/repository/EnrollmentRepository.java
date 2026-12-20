package com.marvellous.MarvellousFullStackPortal.repository;
import com.marvellous.MarvellousFullStackPortal.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    long countByCourseId(Long courseId);
    @Transactional void deleteByStudentId(Long studentId);
    @Transactional void deleteByCourseId(Long courseId);
}
