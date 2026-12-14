package in.luxtronics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.modulith.Modulithic;

/**
 * Luxtronics modular monolith. One artifact runs as the {@code api} or the {@code worker} role
 * (Spring profiles, Part 2 section 8.4). Seven modules plus the shared module (D-42).
 */
@SpringBootApplication
@Modulithic(sharedModules = "shared")
public class LuxtronicsApplication {

    public static void main(String[] args) {
        SpringApplication.run(LuxtronicsApplication.class, args);
    }
}
