package com.petcustom.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("cart")
public class Cart {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long styleId;
    private Long fabricId;
    private Long patternId;
    private String customText;
    private String textColor;
    private Integer textPositionX;
    private Integer textPositionY;
    private String previewImage;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
    @TableLogic
    private Integer deleted;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    // ===== 关联展示字段（非数据库字段） =====
    @TableField(exist = false)
    private String styleName;
    @TableField(exist = false)
    private String styleImage;
    @TableField(exist = false)
    private String fabricName;
    @TableField(exist = false)
    private String fabricColor;
    @TableField(exist = false)
    private String fabricColorCode;
    @TableField(exist = false)
    private String patternName;
    @TableField(exist = false)
    private String patternImage;
}
