package com.petcustom.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.Pattern;
import com.petcustom.service.PatternService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "图案模块")
@RestController
@RequestMapping("/api/pattern")
public class PatternController {

    @Autowired
    private PatternService patternService;

    @ApiOperation("图案列表")
    @GetMapping("/list")
    public R<List<Pattern>> list(@RequestParam(required = false) String category) {
        QueryWrapper<Pattern> wrapper = new QueryWrapper<>();
        wrapper.eq("status", 1);
        if (category != null && !category.isEmpty()) {
            wrapper.eq("category", category);
        }
        wrapper.orderByAsc("sort");
        return R.ok(patternService.list(wrapper));
    }

    @ApiOperation("图案详情")
    @GetMapping("/detail/{id}")
    public R<Pattern> detail(@PathVariable Long id) {
        return R.ok(patternService.getById(id));
    }

    @ApiOperation("添加图案（管理员）")
    @PostMapping("/add")
    public R<String> add(@RequestBody Pattern pattern) {
        patternService.save(pattern);
        return R.ok("添加成功");
    }

    @ApiOperation("更新图案（管理员）")
    @PutMapping("/update")
    public R<String> update(@RequestBody Pattern pattern) {
        patternService.updateById(pattern);
        return R.ok("更新成功");
    }

    @ApiOperation("删除图案（管理员）")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        patternService.removeById(id);
        return R.ok("删除成功");
    }
}
