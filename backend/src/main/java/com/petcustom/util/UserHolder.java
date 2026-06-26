package com.petcustom.util;

import com.petcustom.entity.User;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class UserHolder {

    private static final ThreadLocal<User> tl = new ThreadLocal<>();
    private static final Map<String, User> tokenMap = new ConcurrentHashMap<>();

    public static void setUser(User user) {
        tl.set(user);
    }

    public static User getUser() {
        return tl.get();
    }

    public static Long getUserId() {
        User user = getUser();
        return user != null ? user.getId() : null;
    }

    public static void removeUser() {
        tl.remove();
    }

    public static void putToken(String token, User user) {
        tokenMap.put(token, user);
    }

    public static User getUserByToken(String token) {
        if (token == null || token.isEmpty()) {
            return null;
        }
        return tokenMap.get(token);
    }

    public static void removeToken(String token) {
        tokenMap.remove(token);
    }
}
