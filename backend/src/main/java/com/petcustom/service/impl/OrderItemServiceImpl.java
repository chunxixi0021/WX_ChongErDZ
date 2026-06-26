package com.petcustom.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.OrderItem;
import com.petcustom.mapper.OrderItemMapper;
import com.petcustom.service.OrderItemService;
import org.springframework.stereotype.Service;

@Service
public class OrderItemServiceImpl extends ServiceImpl<OrderItemMapper, OrderItem> implements OrderItemService {
}
