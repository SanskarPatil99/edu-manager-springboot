package com.marvellous.MarvellousFullStackPortal.controller;

import com.marvellous.MarvellousFullStackPortal.model.Announcement;
import com.marvellous.MarvellousFullStackPortal.repository.AnnouncementRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {
    private final AnnouncementRepository repo;
    public AnnouncementController(AnnouncementRepository repo) { this.repo = repo; }

    @GetMapping public List<Announcement> all() { return repo.findAllByOrderByCreatedAtDesc(); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Announcement create(@Valid @RequestBody Announcement a) { a.setCreatedAt(LocalDateTime.now()); return repo.save(a); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found");
        repo.deleteById(id);
    }
}
