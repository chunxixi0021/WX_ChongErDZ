package com.petcustom.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.User;
import com.petcustom.mapper.UserMapper;
import com.petcustom.service.UserService;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    @Override
    public User login(String username, String password) {
        QueryWrapper<User> wrapper = new QueryWrapper<>();
        wrapper.eq("username", username).eq("password", password).eq("is_admin", 1).eq("status", 1);
        return baseMapper.selectOne(wrapper);
    }

    @Override
    public User wxLogin(String openid, String nickname, String avatar, Integer gender) {
        User user = getByOpenid(openid);
        if (user == null) {
            // 新用户注册
            user = new User();
            user.setOpenid(openid);
            user.setUsername(openid);  // 用唯一openid填充username，避免uk_username冲突
            user.setNickname(nickname != null ? nickname : "微信用户");
            user.setAvatar(avatar != null ? avatar : "");
            user.setGender(gender != null ? gender : 0);
            user.setStatus(1);
            baseMapper.insert(user);
        } else {
            // 老用户回登：只在传入值有效时才更新，避免覆盖已有信息
            if (nickname != null && !nickname.isEmpty() && !"微信用户".equals(nickname)) {
                user.setNickname(nickname);
            }
            if (avatar != null && !avatar.isEmpty()) {
                user.setAvatar(avatar);
            }
            if (gender != null && gender > 0) {
                user.setGender(gender);
            }
            baseMapper.updateById(user);
        }
        return user;
    }

    @Override
    public User getByOpenid(String openid) {
        QueryWrapper<User> wrapper = new QueryWrapper<>();
        wrapper.eq("openid", openid);
        return baseMapper.selectOne(wrapper);
    }

    @Override
    public boolean physicalDeleteById(Long id) {
        return baseMapper.physicalDeleteById(id) > 0;
    }

    @Override
    public void mergeOpenid(String oldOpenid, String newOpenid) {
        if (oldOpenid == null || newOpenid == null || oldOpenid.equals(newOpenid)) {
            return;
        }
        User oldUser = getByOpenid(oldOpenid);
        User newUser = getByOpenid(newOpenid);
        if (oldUser == null) {
            return;  // 旧 openid 没有账号，无需合并
        }
        if (newUser != null && !newUser.getId().equals(oldUser.getId())) {
            // 两个 openid 都有关联账号且不是同一个 → 旧账号已是冗余数据，直接删除
            baseMapper.physicalDeleteById(oldUser.getId());
            log.info("合并 openid: 删除冗余旧账号 userId={}, 保留真实 openid 账号 userId={}", oldUser.getId(), newUser.getId());
        } else if (newUser == null) {
            // 只有旧账号存在 → 把旧账号的 openid 更新为新的真实 openid
            oldUser.setOpenid(newOpenid);
            oldUser.setUsername(newOpenid);
            baseMapper.updateById(oldUser);
            log.info("升级 openid: userId={} 从 {} 升级到 {}", oldUser.getId(), oldOpenid, newOpenid);
        }
    }

    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(UserServiceImpl.class);
}
