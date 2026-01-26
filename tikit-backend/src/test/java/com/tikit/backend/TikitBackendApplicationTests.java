package com.tikit.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = {
    "spring.cloud.aws.credentials.access-key=test",
    "spring.cloud.aws.credentials.secret-key=test",
    "spring.cloud.aws.region.static=ap-northeast-2",
    "spring.cloud.aws.s3.bucket=test-bucket",
    "spring.cloud.aws.stack.auto=false"
})
@ActiveProfiles("test")
class TikitBackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
