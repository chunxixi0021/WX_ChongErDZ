package com.petcustom.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petcustom.entity.Comment;

import java.util.List;

public interface CommentService extends IService<Comment> {

    /**
     * 提交评价（含订单校验和重复检查）
     * @return 保存后的评价对象（含订单关联的款式/面料名称）
     */
    Comment submitComment(Comment comment);

    /**
     * 获取某商品的评价列表（含用户信息）
     */
    List<Comment> listByStyleId(Long styleId);

    /**
     * 获取全部评价列表（含用户信息，管理端用）
     */
    List<Comment> listAllWithUser();

    /**
     * 获取我的评价列表（含订单信息）
     */
    List<Comment> listMyComments(Long userId);

    /**
     * 获取某订单的评价
     */
    List<Comment> listByOrderId(Long orderId);
}
