package com.example.dapdap.auth.jwt;

import com.example.dapdap.auth.domain.CustomUserDetails;
import com.example.dapdap.auth.domain.UserStatus;
import com.example.dapdap.users.entity.User;
import com.example.dapdap.users.repository.UserRepository;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    @Value("${app.security.enabled:true}")
    private boolean securityEnabled;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        // 성능 테스트를 위해 보안이 비활성화된 경우 필터 스킵
        if (!securityEnabled) {
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String accessToken = header.substring(7);

        try {
            jwtUtil.validateToken(accessToken);
        } catch (ExpiredJwtException e) {
            unauthorized(response, "access token expired");
            return;
        } catch (JwtException | IllegalArgumentException e) {
            unauthorized(response, "invalid token");
            return;
        }

        if (!"access".equals(jwtUtil.getCategory(accessToken))) {
            unauthorized(response, "invalid access token");
            return;
        }

        String email = jwtUtil.getUsername(accessToken);
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            unauthorized(response, "user not found");
            return;
        }

        if (user.getStatus() == UserStatus.INACTIVE) {
            unauthorized(response, "user inactive");
            return;
        }

        CustomUserDetails customUserDetails = new CustomUserDetails(user);
        Authentication authToken = new UsernamePasswordAuthenticationToken(
                customUserDetails,
                null,
                customUserDetails.getAuthorities()
        );

        SecurityContextHolder.getContext().setAuthentication(authToken);
        filterChain.doFilter(request, response);
    }

    private void unauthorized(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().write(message);
    }
}
