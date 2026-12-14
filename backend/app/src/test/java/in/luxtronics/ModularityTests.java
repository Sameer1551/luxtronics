package in.luxtronics;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

/** Module boundaries are enforced by the build (Part 2 section 25.1 rule 3, section 24.1). */
class ModularityTests {

    @Test
    void verifiesModuleStructure() {
        ApplicationModules.of(LuxtronicsApplication.class).verify();
    }
}
