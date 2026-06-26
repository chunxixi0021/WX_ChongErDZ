package com.petcustom;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.petcustom.mapper")
public class PetCustomApplication {
    public static void main(String[] args) {
        SpringApplication.run(PetCustomApplication.class, args);
        System.out.println("========================================");
        System.out.println("  宠儿定制后端服务启动成功！");
        System.out.println("  端口: 8088");
        System.out.println("  Swagger: http://localhost:8088/swagger-ui.html");
        System.out.println("========================================");
    }
}
