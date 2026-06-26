package com.petcustom.controller;

import com.petcustom.common.R;
import com.petcustom.entity.Comment;
import com.petcustom.service.CommentService;
import com.petcustom.util.UserHolder;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "评价模块")
@RestController
@RequestMapping("/api/comment")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @ApiOperation("提交评价（含订单校验+重复拦截）")
    @PostMapping("/add")
    public R<Comment> add(@RequestBody Comment comment) {
        Long userId = UserHolder.getUserId();
        comment.setUserId(userId);
        try {
            Comment saved = commentService.submitComment(comment);
            return R.ok("评价成功", saved);
        } catch (RuntimeException e) {
            return R.error(e.getMessage());
        }
    }

    @ApiOperation("我的评价（含订单款式面料信息）")
    @GetMapping("/myList")
    public R<List<Comment>> myList() {
        Long userId = UserHolder.getUserId();
        return R.ok(commentService.listMyComments(userId));
    }

    @ApiOperation("某订单的评价列表（含用户信息）")
    @GetMapping("/list/{orderId}")
    public R<List<Comment>> listByOrder(@PathVariable Long orderId) {
        return R.ok(commentService.listByOrderId(orderId));
    }

    @ApiOperation("某款式的评价列表（商品详情页用，含用户信息）")
    @GetMapping("/listByStyle/{styleId}")
    public R<List<Comment>> listByStyle(@PathVariable Long styleId) {
        return R.ok(commentService.listByStyleId(styleId));
    }

    @ApiOperation("全部评价列表（管理端，含用户+订单信息）")
    @GetMapping("/all")
    public R<List<Comment>> all() {
        return R.ok(commentService.listAllWithUser());
    }

    @ApiOperation("商家回复评价")
    @PutMapping("/reply")
    public R<String> reply(@RequestBody Comment comment) {
        commentService.updateById(comment);
        return R.ok("回复成功");
    }

    @ApiOperation("隐藏评价（管理端）")
    @PutMapping("/hide/{id}")
    public R<String> hide(@PathVariable Long id) {
        Comment comment = commentService.getById(id);
        if (comment != null) {
            comment.setStatus(0);
            commentService.updateById(comment);
        }
        return R.ok("已隐藏");
    }

    @ApiOperation("显示评价（管理端）")
    @PutMapping("/show/{id}")
    public R<String> show(@PathVariable Long id) {
        Comment comment = commentService.getById(id);
        if (comment != null) {
            comment.setStatus(1);
            commentService.updateById(comment);
        }
        return R.ok("已显示");
    }

    @ApiOperation("删除评价（管理端）")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        commentService.removeById(id);
        return R.ok("删除成功");
    }
}
