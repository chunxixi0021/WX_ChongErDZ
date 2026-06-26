package com.petcustom.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petcustom.entity.Pet;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PetMapper extends BaseMapper<Pet> {
}
