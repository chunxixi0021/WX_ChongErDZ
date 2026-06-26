package com.petcustom.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.Pet;
import com.petcustom.service.PetService;
import com.petcustom.util.UserHolder;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "宠物模块")
@RestController
@RequestMapping("/api/pet")
public class PetController {

    @Autowired
    private PetService petService;

    @ApiOperation("我的宠物列表")
    @GetMapping("/list")
    public R<List<Pet>> list() {
        Long userId = UserHolder.getUserId();
        QueryWrapper<Pet> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("create_time");
        return R.ok(petService.list(wrapper));
    }

    @ApiOperation("宠物详情")
    @GetMapping("/detail/{id}")
    public R<Pet> detail(@PathVariable Long id) {
        return R.ok(petService.getById(id));
    }

    @ApiOperation("添加宠物")
    @PostMapping("/add")
    public R<String> add(@RequestBody Pet pet) {
        Long userId = UserHolder.getUserId();
        pet.setUserId(userId);
        petService.save(pet);
        return R.ok("添加成功");
    }

    @ApiOperation("更新宠物")
    @PutMapping("/update")
    public R<String> update(@RequestBody Pet pet) {
        petService.updateById(pet);
        return R.ok("更新成功");
    }

    @ApiOperation("删除宠物")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        petService.removeById(id);
        return R.ok("删除成功");
    }

    @ApiOperation("全部宠物列表（管理员）")
    @GetMapping("/all")
    public R<List<Pet>> all() {
        return R.ok(petService.list());
    }
}
