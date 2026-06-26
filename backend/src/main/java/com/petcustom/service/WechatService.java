package com.petcustom.service;

import cn.hutool.core.util.StrUtil;
import cn.hutool.http.HttpUtil;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * 微信小程序服务 — 用 code 换取 openid
 */
@Service
public class WechatService {

    private static final Logger log = LoggerFactory.getLogger(WechatService.class);

    private static final String WX_API = "https://api.weixin.qq.com/sns/jscode2session";

    @Value("${wechat.app-id:}")
    private String appId;

    @Value("${wechat.app-secret:}")
    private String appSecret;

    /**
     * 用 wx.login 返回的 code 换取 openid。
     * 如果未配置 appId/appSecret（开发环境），返回 null，由调用方使用前端传入的持久化 openid。
     */
    public String code2openid(String code) {
        if (StrUtil.isBlank(appId) || StrUtil.isBlank(appSecret)) {
            log.info("微信未配置 appId/appSecret，返回 null 由前端 openid 兜底");
            return null;
        }

        String url = StrUtil.format("{}?appid={}&secret={}&js_code={}&grant_type=authorization_code",
                WX_API, appId, appSecret, code);

        try {
            String body = HttpUtil.get(url);
            JSONObject json = JSONUtil.parseObj(body);
            if (json.containsKey("openid")) {
                String openid = json.getStr("openid");
                log.info("微信登录成功，openid: {}", openid);
                return openid;
            }
            log.warn("微信返回错误: {}", body);
        } catch (Exception e) {
            log.error("调用微信接口失败", e);
        }

        // 微信 API 失败时返回 null，由前端持久化 openid 兜底
        return null;
    }
}
