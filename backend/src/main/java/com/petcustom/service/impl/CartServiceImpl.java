package com.petcustom.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.Cart;
import com.petcustom.mapper.CartMapper;
import com.petcustom.service.CartService;
import org.springframework.stereotype.Service;

@Service
public class CartServiceImpl extends ServiceImpl<CartMapper, Cart> implements CartService {
}
