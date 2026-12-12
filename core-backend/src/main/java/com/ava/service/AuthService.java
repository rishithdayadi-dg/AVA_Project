package com.ava.service;

import com.ava.dto.AuthResponse;
import com.ava.dto.LoginRequest;
import com.ava.model.User;
import com.ava.repository.UserRepository;
import com.ava.security.JwtUtils;
import jakarta.annotation.PostConstruct;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
    }

    @PostConstruct
    public void initDefaultUsers() {
        if (!userRepository.existsByUsername("admin")) {
            userRepository.save(new User("admin", passwordEncoder.encode("admin123"), "ADMIN"));
        }
        if (!userRepository.existsByUsername("evaluator01")) {
            userRepository.save(new User("evaluator01", passwordEncoder.encode("eval123"), "EVALUATOR"));
        }
        if (!userRepository.existsByUsername("student01")) {
            userRepository.save(new User("student01", passwordEncoder.encode("student123"), "AUTHOR"));
        }
    }

    public AuthResponse login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        if (userOpt.isEmpty() || !passwordEncoder.matches(request.getPassword(), userOpt.get().getPasswordHash())) {
            throw new RuntimeException("Invalid username or password");
        }
        User user = userOpt.get();
        String token = jwtUtils.generateToken(user.getUsername(), user.getRole(), user.getId());
        return new AuthResponse(token, user.getUsername(), user.getRole(), user.getId());
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }
}
