package com.evaluation.springboot.controller;

import com.evaluation.springboot.entity.AppUser;
import com.evaluation.springboot.repository.AppUserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "MANAGER", "USER");
    private static final Set<String> ALLOWED_DEPARTMENTS = Set.of("OPERATIONS", "FINANCE", "IT", "HR", "REPORTING");
    private static final Set<String> ALLOWED_ACCESS_LEVELS = Set.of("STANDARD", "ELEVATED", "AUDITOR");

    private final AppUserRepository userRepository;

    public UserController(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/control-profile")
    public Map<String, Object> createControlProfile(@RequestBody Map<String, String> request) {
        String username = clean(request.get("username"));
        String password = firstPresent(request.get("password"), request.get("securityKey"));
        String fullName = clean(request.get("fullName"));
        String email = clean(request.get("email"));
        String role = normalizeChoice(request.get("role"), "USER");
        String department = normalizeChoice(request.get("department"), "REPORTING");
        String accessLevel = normalizeChoice(request.get("accessLevel"), "STANDARD");

        validateRequired(username, password, fullName, email);
        validateChoices(role, department, accessLevel);
        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists.");
        }

        AppUser user = userRepository.save(new AppUser(username, password, fullName, email, role, department, accessLevel));
        return userResponse(user);
    }

    @GetMapping("/control-profiles")
    public List<Map<String, Object>> getControlProfiles() {
        return getUsers();
    }

    @PutMapping("/control-profile/{id}")
    public Map<String, Object> updateControlProfile(@PathVariable Long id, @RequestBody Map<String, String> request) {
        AppUser user = findUser(id);
        String fullName = clean(request.get("fullName"));
        String email = clean(request.get("email"));
        String password = firstPresent(request.get("password"), request.get("securityKey"));
        String role = normalizeChoice(request.get("role"), user.getRole());
        String department = normalizeChoice(request.get("department"), user.getDepartment());
        String accessLevel = normalizeChoice(request.get("accessLevel"), user.getAccessLevel());

        if (isBlank(fullName) || isBlank(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "fullName and email are required.");
        }
        validateChoices(role, department, accessLevel);

        user.setFullName(fullName);
        user.setEmail(email);
        if (!isBlank(password)) {
            user.setPassword(password);
        }
        user.setRole(role);
        user.setDepartment(department);
        user.setAccessLevel(accessLevel);

        return userResponse(userRepository.save(user));
    }

    @DeleteMapping("/control-profile/{id}")
    public Map<String, String> deleteControlProfile(@PathVariable Long id) {
        AppUser user = findUser(id);
        userRepository.delete(user);
        return Map.of("status", "deleted");
    }

    @GetMapping("/username/{username}")
    public Map<String, Object> getUserByUsername(@PathVariable String username) {
        return userRepository.findByUsername(username)
                .map(this::userResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
    }

    @GetMapping
    public List<Map<String, Object>> getUsers() {
        return userRepository.findAll().stream()
                .map(this::userResponse)
                .toList();
    }

    @PutMapping("/{id}/access-level")
    public Map<String, Object> updateUserAccessLevel(@PathVariable Long id, @RequestBody Map<String, String> request) {
        AppUser user = findUser(id);
        String accessLevel = normalizeChoice(request.get("accessLevel"), null);
        if (!ALLOWED_ACCESS_LEVELS.contains(accessLevel)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid access level.");
        }

        user.setAccessLevel(accessLevel);
        return userResponse(userRepository.save(user));
    }

    private AppUser findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));
    }

    private void validateRequired(String username, String password, String fullName, String email) {
        if (isBlank(username) || isBlank(password) || isBlank(fullName) || isBlank(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username, password, fullName and email are required.");
        }
    }

    private void validateChoices(String role, String department, String accessLevel) {
        if (!ALLOWED_ROLES.contains(role) || !ALLOWED_DEPARTMENTS.contains(department) || !ALLOWED_ACCESS_LEVELS.contains(accessLevel)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role, department or access level.");
        }
    }

    private Map<String, Object> userResponse(AppUser user) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("fullName", user.getFullName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("department", user.getDepartment());
        response.put("accessLevel", user.getAccessLevel());
        response.put("createdAt", user.getCreatedAt());
        return response;
    }

    private String normalizeChoice(String value, String fallback) {
        return isBlank(value) ? fallback : value.trim().toUpperCase(Locale.ROOT);
    }

    private String firstPresent(String primary, String fallback) {
        return isBlank(primary) ? clean(fallback) : clean(primary);
    }

    private String clean(String value) {
        return value == null ? null : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
