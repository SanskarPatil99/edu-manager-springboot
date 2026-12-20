package com.marvellous.MarvellousFullStackPortal.controller;

import com.marvellous.MarvellousFullStackPortal.config.AuthInterceptor;
import com.marvellous.MarvellousFullStackPortal.model.User;
import com.marvellous.MarvellousFullStackPortal.repository.UserRepository;
import jakarta.servlet.http.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users; private final PasswordEncoder encoder;
    public AuthController(UserRepository users, PasswordEncoder encoder) { this.users = users; this.encoder = encoder; }

    @PostMapping("/register")
    public User register(@RequestBody Map<String, String> body, HttpServletRequest req) {
        String name = clean(body.get("fullName")), email = clean(body.get("email")), pw = body.get("password");
        if (name.isEmpty() || email.isEmpty() || pw == null || pw.length() < 6)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email and a password of at least 6 characters are required");
        if (users.existsByEmailIgnoreCase(email))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        User u = users.save(new User(name, email, encoder.encode(pw), "ADMIN"));
        login(req, u);
        return u;
    }

    @PostMapping("/login")
    public User login(@RequestBody Map<String, String> body, HttpServletRequest req) {
        User u = users.findByEmailIgnoreCase(clean(body.get("email")))
                .filter(x -> body.get("password") != null && encoder.matches(body.get("password"), x.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        login(req, u);
        return u;
    }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpSession session) {
        session.invalidate();
        return Map.of("message", "Logged out");
    }

    @GetMapping("/me")
    public User me(HttpSession session) {
        Long id = (Long) session.getAttribute(AuthInterceptor.SESSION_USER);
        return users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired"));
    }

    private void login(HttpServletRequest req, User u) {
        HttpSession old = req.getSession(false);
        if (old != null) old.invalidate();   // prevents session fixation
        req.getSession(true).setAttribute(AuthInterceptor.SESSION_USER, u.getId());
    }
    private String clean(String s) { return s == null ? "" : s.trim(); }
}
