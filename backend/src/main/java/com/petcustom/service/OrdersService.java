package com.petcustom.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petcustom.entity.Orders;

import java.util.List;

public interface OrdersService extends IService<Orders> {

    Orders createOrder(Long userId, Long petId, List<Long> cartIds, String receiverName,
                       String receiverPhone, String receiverAddress, String remark);

    boolean payOrder(Long orderId);

    boolean updateStatus(Long orderId, Integer status);
}
