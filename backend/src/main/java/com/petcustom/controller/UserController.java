package com.petcustom.controller;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.User;
import com.petcustom.service.UserService;
import com.petcustom.service.WechatService;
import com.petcustom.util.UserHolder;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Api(tags = "用户模块")
@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private WechatService wechatService;

    @ApiOperation("微信登录")
    @PostMapping("/wxLogin")
    public R<Map<String, Object>> wxLogin(@RequestBody Map<String, Object> params) {
        String code = (String) params.get("code");
        String frontendOpenid = (String) params.get("openid");
        String openid = null;

        // 1. 优先用微信 code 换取真实 openid（正式环境配置后自动生效）
        if (code != null && !code.isEmpty()) {
            String wxOpenid = wechatService.code2openid(code);
            if (wxOpenid != null) {
                openid = wxOpenid;
                log.info("使用微信真实 openid: {}", openid);
                // 如果前端传的 device openid 和真实 openid 不同，
                // 尝试把旧 device openid 关联的账号迁移到真实 openid
                if (frontendOpenid != null && !frontendOpenid.isEmpty()
                        && !frontendOpenid.equals(wxOpenid)) {
                    userService.mergeOpenid(frontendOpenid, wxOpenid);
                }
            }
        }

        // 2. 微信未配置或换取失败 → 使用前端持久化的设备 openid 兜底
        if (openid == null) {
            if (frontendOpenid != null && !frontendOpenid.isEmpty()) {
                openid = frontendOpenid;
                log.info("使用前端设备 openid: {}", openid);
            } else {
                log.warn("登录请求缺少用户标识");
                return R.error("登录参数异常，请重试");
            }
        }

        String nickname = (String) params.getOrDefault("nickname", "微信用户");
        String avatar = (String) params.getOrDefault("avatar", "");
        Integer gender = (Integer) params.getOrDefault("gender", 0);

        User user = userService.wxLogin(openid, nickname, avatar, gender);
        String token = IdUtil.simpleUUID();
        UserHolder.putToken(token, user);

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("user", user);
        return R.ok("登录成功", result);
    }

    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(UserController.class);

    @ApiOperation("获取用户信息")
    @GetMapping("/info")
    public R<User> info() {
        User user = UserHolder.getUser();
        if (user == null) {
            return R.error("未登录");
        }
        return R.ok(user);
    }

    @ApiOperation("更新用户信息")
    @PutMapping("/update")
    public R<String> update(@RequestBody User user) {
        Long userId = UserHolder.getUserId();
        if (userId == null) {
            return R.error("未登录");
        }
        user.setId(userId);
        userService.updateById(user);
        return R.ok("更新成功");
    }

    @ApiOperation("管理员编辑用户")
    @PutMapping("/adminUpdate")
    public R<String> adminUpdate(@RequestBody User user) {
        if (user.getId() == null) {
            return R.error("用户ID不能为空");
        }
        userService.updateById(user);
        return R.ok("更新成功");
    }

    @ApiOperation("用户列表（管理员）")
    @GetMapping("/list")
    public R<Object> list() {
        return R.ok(userService.list());
    }

    @ApiOperation("删除用户（管理员）— 物理删除")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        if (id == null || id <= 0) {
            return R.error("用户ID无效");
        }
        // 不允许删除管理员
        User user = userService.getById(id);
        if (user != null && user.getIsAdmin() != null && user.getIsAdmin() == 1) {
            return R.error("不能删除管理员账号");
        }
        // 物理删除：直接从数据库移除记录
        boolean deleted = userService.physicalDeleteById(id);
        if (deleted) {
            return R.ok("删除成功");
        }
        return R.error("删除失败，用户不存在");
    }
}
