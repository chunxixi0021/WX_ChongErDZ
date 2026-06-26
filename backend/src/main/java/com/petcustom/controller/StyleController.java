package com.petcustom.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.Style;
import com.petcustom.service.StyleService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "款式模块")
@RestController
@RequestMapping("/api/style")
public class StyleController {

    @Autowired
    private StyleService styleService;

    @ApiOperation("款式列表")
    @GetMapping("/list")
    public R<List<Style>> list(@RequestParam(required = false) String category) {
        QueryWrapper<Style> wrapper = new QueryWrapper<>();
        wrapper.eq("status", 1);
        if (category != null && !category.isEmpty()) {
            wrapper.eq("category", category);
        }
        wrapper.orderByAsc("sort");
        return R.ok(styleService.list(wrapper));
    }

    @ApiOperation("款式详情")
    @GetMapping("/detail/{id}")
    public R<Style> detail(@PathVariable Long id) {
        return R.ok(styleService.getById(id));
    }

    @ApiOperation("添加款式（管理员）")
    @PostMapping("/add")
    public R<String> add(@RequestBody Style style) {
        styleService.save(style);
        return R.ok("添加成功");
    }

    @ApiOperation("更新款式（管理员）")
    @PutMapping("/update")
    public R<String> update(@RequestBody Style style) {
        styleService.updateById(style);
        return R.ok("更新成功");
    }

    @ApiOperation("删除款式（管理员）")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        styleService.removeById(id);
        return R.ok("删除成功");
    }
}
