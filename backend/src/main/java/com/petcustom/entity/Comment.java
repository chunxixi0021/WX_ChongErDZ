package com.petcustom.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("comment")
public class Comment {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long orderId;
    private String orderNo;
    private Integer rating;
    private String content;
    private String images;
    private String reply;
    private Integer status;
    @TableLogic
    private Integer deleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    // ===== 关联展示字段（非数据库字段） =====
    @TableField(exist = false)
    private String userNickname;
    @TableField(exist = false)
    private String userAvatar;
    @TableField(exist = false)
    private String styleName;       // 订单关联的款式名称
    @TableField(exist = false)
    private String fabricName;      // 订单关联的面料名称
}
