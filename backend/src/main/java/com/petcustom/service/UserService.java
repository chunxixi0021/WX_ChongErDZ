package com.petcustom.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petcustom.entity.User;

public interface UserService extends IService<User> {

    User login(String username, String password);

    User wxLogin(String openid, String nickname, String avatar, Integer gender);

    User getByOpenid(String openid);

    /** 物理删除用户（从数据库中真正删除） */
    boolean physicalDeleteById(Long id);

    /**
     * 合并 openid：将旧 openid 关联的账号迁移到新 openid
     * 场景：从设备 ID 升级到微信真实 openid 时，保留用户原有数据
     */
    void mergeOpenid(String oldOpenid, String newOpenid);
}
