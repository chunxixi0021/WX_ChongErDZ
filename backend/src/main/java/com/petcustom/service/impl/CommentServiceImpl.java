package com.petcustom.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.*;
import com.petcustom.mapper.*;
import com.petcustom.service.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class CommentServiceImpl extends ServiceImpl<CommentMapper, Comment> implements CommentService {

    @Autowired
    private OrdersMapper ordersMapper;
    @Autowired
    private OrderItemMapper orderItemMapper;
    @Autowired
    private UserMapper userMapper;
    @Autowired
    private StyleMapper styleMapper;

    @Override
    public Comment submitComment(Comment comment) {
        // 1. 校验订单是否存在且属于该用户
        Orders order = ordersMapper.selectById(comment.getOrderId());
        if (order == null) {
            throw new RuntimeException("订单不存在");
        }
        if (!order.getUserId().equals(comment.getUserId())) {
            throw new RuntimeException("无权评价该订单");
        }
        // 2. 只有"已完成"（状态4）的订单才能评价
        if (order.getOrderStatus() != 4) {
            throw new RuntimeException("订单尚未完成，无法评价");
        }
        // 3. 检查是否已评价（同一订单不可重复评价）
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("order_id", comment.getOrderId()).eq("user_id", comment.getUserId());
        if (baseMapper.selectCount(wrapper) > 0) {
            throw new RuntimeException("该订单已评价，不可重复评价");
        }
        // 4. 校验评分范围
        if (comment.getRating() == null || comment.getRating() < 1 || comment.getRating() > 5) {
            comment.setRating(5);
        }
        // 5. 校验内容
        if (comment.getContent() == null || comment.getContent().trim().isEmpty()) {
            throw new RuntimeException("评价内容不能为空");
        }
        // 6. 填充订单号
        comment.setOrderNo(order.getOrderNo());
        // 7. 默认状态：显示
        if (comment.getStatus() == null) {
            comment.setStatus(1);
        }
        baseMapper.insert(comment);

        // 8. 填充订单关联的款式/面料名称
        enrichWithOrderInfo(comment);

        return comment;
    }

    @Override
    public List<Comment> listByStyleId(Long styleId) {
        // 查询包含该款式的所有订单明细
        QueryWrapper<OrderItem> itemWrapper = new QueryWrapper<>();
        itemWrapper.eq("style_id", styleId);
        List<OrderItem> items = orderItemMapper.selectList(itemWrapper);
        if (items.isEmpty()) return Collections.emptyList();

        List<Long> orderIds = items.stream()
                .map(OrderItem::getOrderId).distinct().collect(Collectors.toList());

        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.in("order_id", orderIds).eq("status", 1).orderByDesc("create_time");
        List<Comment> comments = baseMapper.selectList(wrapper);
        enrichWithUser(comments);
        return comments;
    }

    @Override
    public List<Comment> listAllWithUser() {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.orderByDesc("create_time");
        List<Comment> comments = baseMapper.selectList(wrapper);
        enrichWithUser(comments);
        enrichWithOrderInfoBatch(comments);
        return comments;
    }

    @Override
    public List<Comment> listMyComments(Long userId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("create_time");
        List<Comment> comments = baseMapper.selectList(wrapper);
        enrichWithOrderInfoBatch(comments);
        return comments;
    }

    @Override
    public List<Comment> listByOrderId(Long orderId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("order_id", orderId).eq("status", 1).orderByDesc("create_time");
        List<Comment> comments = baseMapper.selectList(wrapper);
        enrichWithUser(comments);
        return comments;
    }

    // ===== 私有辅助方法 =====

    /**
     * 为评价列表填充用户昵称和头像
     */
    private void enrichWithUser(List<Comment> comments) {
        if (comments == null || comments.isEmpty()) return;
        List<Long> userIds = comments.stream()
                .map(Comment::getUserId).distinct().collect(Collectors.toList());
        if (userIds.isEmpty()) return;

        Map<Long, User> userMap = userMapper.selectBatchIds(userIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u));

        for (Comment c : comments) {
            User u = userMap.get(c.getUserId());
            if (u != null) {
                c.setUserNickname(u.getNickname());
                c.setUserAvatar(u.getAvatar());
            }
        }
    }

    /**
     * 为单个评价填充订单的款式/面料名称
     */
    private void enrichWithOrderInfo(Comment comment) {
        if (comment.getOrderId() == null) return;
        QueryWrapper<OrderItem> wrapper = new QueryWrapper<>();
        wrapper.eq("order_id", comment.getOrderId()).last("LIMIT 1");
        OrderItem item = orderItemMapper.selectOne(wrapper);
        if (item != null) {
            comment.setStyleName(item.getStyleName());
            comment.setFabricName(item.getFabricName());
        }
    }

    /**
     * 批量填充订单信息
     */
    private void enrichWithOrderInfoBatch(List<Comment> comments) {
        if (comments == null || comments.isEmpty()) return;
        List<Long> orderIds = comments.stream()
                .map(Comment::getOrderId).distinct().collect(Collectors.toList());
        if (orderIds.isEmpty()) return;

        QueryWrapper<OrderItem> wrapper = new QueryWrapper<>();
        wrapper.in("order_id", orderIds);
        List<OrderItem> items = orderItemMapper.selectList(wrapper);
        Map<Long, OrderItem> itemMap = items.stream()
                .collect(Collectors.toMap(OrderItem::getOrderId, i -> i, (a, b) -> a));

        for (Comment c : comments) {
            OrderItem item = itemMap.get(c.getOrderId());
            if (item != null) {
                c.setStyleName(item.getStyleName());
                c.setFabricName(item.getFabricName());
            }
        }
    }
}
