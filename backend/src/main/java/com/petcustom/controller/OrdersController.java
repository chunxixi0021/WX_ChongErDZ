package com.petcustom.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.Orders;
import com.petcustom.service.OrdersService;
import com.petcustom.util.UserHolder;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Api(tags = "订单模块")
@RestController
@RequestMapping("/api/order")
public class OrdersController {

    @Autowired
    private OrdersService ordersService;

    @ApiOperation("创建订单")
    @PostMapping("/create")
    public R<Orders> create(@RequestBody Map<String, Object> params) {
        Long userId = UserHolder.getUserId();
        @SuppressWarnings("unchecked")
        List<Long> cartIds = (List<Long>) params.get("cartIds");
        Long petId = Long.valueOf(params.get("petId").toString());
        String receiverName = (String) params.get("receiverName");
        String receiverPhone = (String) params.get("receiverPhone");
        String receiverAddress = (String) params.get("receiverAddress");
        String remark = (String) params.getOrDefault("remark", "");

        Orders order = ordersService.createOrder(userId, petId, cartIds,
                receiverName, receiverPhone, receiverAddress, remark);
        if (order == null) {
            return R.error("创建订单失败");
        }
        return R.ok("创建成功", order);
    }

    @ApiOperation("支付订单")
    @PostMapping("/pay/{orderId}")
    public R<String> pay(@PathVariable Long orderId) {
        boolean success = ordersService.payOrder(orderId);
        if (success) {
            return R.ok("支付成功");
        }
        return R.error("支付失败");
    }

    @ApiOperation("我的订单")
    @GetMapping("/list")
    public R<List<Orders>> list() {
        Long userId = UserHolder.getUserId();
        QueryWrapper<Orders> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("create_time");
        return R.ok(ordersService.list(wrapper));
    }

    @ApiOperation("订单详情")
    @GetMapping("/detail/{id}")
    public R<Orders> detail(@PathVariable Long id) {
        return R.ok(ordersService.getById(id));
    }

    @ApiOperation("订单列表（管理员）")
    @GetMapping("/all")
    public R<List<Orders>> all() {
        return R.ok(ordersService.list());
    }

    @ApiOperation("更新订单状态（管理员）")
    @PutMapping("/updateStatus")
    public R<String> updateStatus(@RequestBody Map<String, Object> params) {
        Long orderId = Long.valueOf(params.get("orderId").toString());
        Integer status = Integer.valueOf(params.get("status").toString());
        boolean success = ordersService.updateStatus(orderId, status);
        if (success) {
            return R.ok("更新成功");
        }
        return R.error("更新失败");
    }

    @ApiOperation("取消订单")
    @PutMapping("/cancel/{id}")
    public R<String> cancel(@PathVariable Long id) {
        boolean success = ordersService.updateStatus(id, 5);
        if (success) {
            return R.ok("取消成功");
        }
        return R.error("取消失败");
    }
}
