package com.petcustom.controller;

import cn.hutool.core.util.IdUtil;
import com.petcustom.common.R;
import com.petcustom.entity.User;
import com.petcustom.service.UserService;
import com.petcustom.util.UserHolder;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Api(tags = "管理员模块")
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserService userService;

    @ApiOperation("管理员登录")
    @PostMapping("/login")
    public R<Map<String, Object>> login(@RequestBody Map<String, String> params) {
        String username = params.get("username");
        String password = params.get("password");

        if (username == null || password == null) {
            return R.error("账号或密码不能为空");
        }

        User user = userService.login(username, password);
        if (user == null) {
            return R.error("账号或密码错误");
        }

        String token = IdUtil.simpleUUID();
        UserHolder.putToken(token, user);

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("user", user);
        return R.ok("登录成功", result);
    }
}
