package com.marvellous.MarvellousFullStackPortal.config;

import jakarta.servlet.http.*;
import org.springframework.web.servlet.HandlerInterceptor;

public class AuthInterceptor implements HandlerInterceptor {
    public static final String SESSION_USER = "userId";

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true;
        HttpSession s = req.getSession(false);
        if (s != null && s.getAttribute(SESSION_USER) != null) return true;
        res.setStatus(401);
        res.setContentType("application/json");
        res.getWriter().write("{\"message\":\"Please log in to continue\"}");
        return false;
    }
}
