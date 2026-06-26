package com.petcustom.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.*;
import com.petcustom.mapper.*;
import com.petcustom.service.OrdersService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrdersServiceImpl extends ServiceImpl<OrdersMapper, Orders> implements OrdersService {

    @Autowired
    private CartMapper cartMapper;

    @Autowired
    private OrderItemMapper orderItemMapper;

    @Override
    @Transactional
    public Orders createOrder(Long userId, Long petId, List<Long> cartIds,
                              String receiverName, String receiverPhone,
                              String receiverAddress, String remark) {
        List<Cart> carts = cartMapper.selectBatchIds(cartIds);
        if (carts.isEmpty()) {
            return null;
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (Cart cart : carts) {
            totalAmount = totalAmount.add(cart.getTotalPrice());
        }

        Orders order = new Orders();
        order.setOrderNo("PC" + System.currentTimeMillis());
        order.setUserId(userId);
        order.setPetId(petId);
        order.setTotalAmount(totalAmount);
        order.setPayAmount(totalAmount);
        order.setPayStatus(0);
        order.setOrderStatus(0);
        order.setReceiverName(receiverName);
        order.setReceiverPhone(receiverPhone);
        order.setReceiverAddress(receiverAddress);
        order.setRemark(remark);
        baseMapper.insert(order);

        for (Cart cart : carts) {
            OrderItem item = new OrderItem();
            item.setOrderId(order.getId());
            item.setStyleId(cart.getStyleId());
            item.setFabricId(cart.getFabricId());
            item.setPatternId(cart.getPatternId());
            item.setCustomText(cart.getCustomText());
            item.setTextColor(cart.getTextColor());
            item.setPreviewImage(cart.getPreviewImage());
            item.setQuantity(cart.getQuantity());
            item.setUnitPrice(cart.getUnitPrice());
            item.setTotalPrice(cart.getTotalPrice());
            orderItemMapper.insert(item);
            cartMapper.deleteById(cart.getId());
        }

        return order;
    }

    @Override
    public boolean payOrder(Long orderId) {
        Orders order = baseMapper.selectById(orderId);
        if (order == null || order.getPayStatus() == 1) {
            return false;
        }
        order.setPayStatus(1);
        order.setPayTime(LocalDateTime.now());
        order.setOrderStatus(1);
        baseMapper.updateById(order);
        return true;
    }

    @Override
    public boolean updateStatus(Long orderId, Integer status) {
        Orders order = baseMapper.selectById(orderId);
        if (order == null) {
            return false;
        }
        order.setOrderStatus(status);
        baseMapper.updateById(order);
        return true;
    }
}
