package com.petcustom.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petcustom.entity.User;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<User> {

    /** 物理删除用户（绕过 @TableLogic） */
    @Delete("DELETE FROM user WHERE id = #{id}")
    int physicalDeleteById(Long id);
}
