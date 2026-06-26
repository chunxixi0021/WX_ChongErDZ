package com.petcustom.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.Fabric;
import com.petcustom.service.FabricService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "面料模块")
@RestController
@RequestMapping("/api/fabric")
public class FabricController {

    @Autowired
    private FabricService fabricService;

    @ApiOperation("面料列表")
    @GetMapping("/list")
    public R<List<Fabric>> list() {
        QueryWrapper<Fabric> wrapper = new QueryWrapper<>();
        wrapper.eq("status", 1).orderByAsc("sort");
        return R.ok(fabricService.list(wrapper));
    }

    @ApiOperation("面料详情")
    @GetMapping("/detail/{id}")
    public R<Fabric> detail(@PathVariable Long id) {
        return R.ok(fabricService.getById(id));
    }

    @ApiOperation("添加面料（管理员）")
    @PostMapping("/add")
    public R<String> add(@RequestBody Fabric fabric) {
        fabricService.save(fabric);
        return R.ok("添加成功");
    }

    @ApiOperation("更新面料（管理员）")
    @PutMapping("/update")
    public R<String> update(@RequestBody Fabric fabric) {
        fabricService.updateById(fabric);
        return R.ok("更新成功");
    }

    @ApiOperation("删除面料（管理员）")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        fabricService.removeById(id);
        return R.ok("删除成功");
    }
}
