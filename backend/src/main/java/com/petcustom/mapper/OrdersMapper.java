package com.petcustom.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petcustom.entity.Orders;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface OrdersMapper extends BaseMapper<Orders> {
}
