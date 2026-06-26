package com.petcustom.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.petcustom.common.R;
import com.petcustom.entity.Cart;
import com.petcustom.entity.Fabric;
import com.petcustom.entity.Pattern;
import com.petcustom.entity.Style;
import com.petcustom.service.CartService;
import com.petcustom.service.FabricService;
import com.petcustom.service.PatternService;
import com.petcustom.service.StyleService;
import com.petcustom.util.UserHolder;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Api(tags = "购物车模块")
@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @Autowired
    private StyleService styleService;

    @Autowired
    private FabricService fabricService;

    @Autowired
    private PatternService patternService;

    @ApiOperation("购物车列表")
    @GetMapping("/list")
    public R<List<Cart>> list() {
        Long userId = UserHolder.getUserId();
        QueryWrapper<Cart> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("create_time");
        List<Cart> carts = cartService.list(wrapper);

        // 填充关联的款式/面料/图案名称，让前端直接展示
        enrichCarts(carts);

        return R.ok(carts);
    }

    @ApiOperation("加入购物车")
    @PostMapping("/add")
    public R<Cart> add(@RequestBody Cart cart) {
        Long userId = UserHolder.getUserId();
        cart.setUserId(userId);
        if (cart.getQuantity() == null || cart.getQuantity() < 1) {
            cart.setQuantity(1);
        }
        // 从数据库读取单价（使用款式的价格 + 面料的加价）
        BigDecimal unitPrice = BigDecimal.ZERO;
        if (cart.getStyleId() != null) {
            Style style = styleService.getById(cart.getStyleId());
            if (style != null && style.getPrice() != null) {
                unitPrice = unitPrice.add(style.getPrice());
            }
        }
        if (cart.getFabricId() != null && cart.getFabricId() > 0) {
            Fabric fabric = fabricService.getById(cart.getFabricId());
            if (fabric != null && fabric.getExtraPrice() != null) {
                unitPrice = unitPrice.add(fabric.getExtraPrice());
            }
        }
        cart.setUnitPrice(unitPrice);
        BigDecimal total = unitPrice.multiply(new BigDecimal(cart.getQuantity()));
        cart.setTotalPrice(total);
        cartService.save(cart);
        // 填充关联名称后返回完整购物车对象
        List<Cart> list = List.of(cart);
        enrichCarts(list);
        return R.ok(cart);
    }

    @ApiOperation("更新购物车")
    @PutMapping("/update")
    public R<String> update(@RequestBody Cart cart) {
        if (cart.getQuantity() != null && cart.getQuantity() > 0 && cart.getUnitPrice() != null) {
            cart.setTotalPrice(cart.getUnitPrice().multiply(new BigDecimal(cart.getQuantity())));
        }
        cartService.updateById(cart);
        return R.ok("更新成功");
    }

    @ApiOperation("删除购物车")
    @DeleteMapping("/delete/{id}")
    public R<String> delete(@PathVariable Long id) {
        cartService.removeById(id);
        return R.ok("删除成功");
    }

    @ApiOperation("清空购物车")
    @DeleteMapping("/clear")
    public R<String> clear() {
        Long userId = UserHolder.getUserId();
        QueryWrapper<Cart> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId);
        cartService.remove(wrapper);
        return R.ok("清空成功");
    }

    @ApiOperation("更新最近购物车项的预览图")
    @PostMapping("/update-preview")
    public R<String> updatePreview(@RequestBody Map<String, String> body) {
        Long userId = UserHolder.getUserId();
        String previewImage = body.get("previewImage");
        if (previewImage == null || previewImage.isEmpty()) {
            return R.ok("无需更新");
        }
        // 查找当前用户最近添加的一条购物车记录
        QueryWrapper<Cart> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).orderByDesc("create_time").last("LIMIT 1");
        Cart latest = cartService.getOne(wrapper);
        if (latest != null) {
            latest.setPreviewImage(previewImage);
            cartService.updateById(latest);
        }
        return R.ok("更新成功");
    }

    /**
     * 为购物车列表填充款式/面料/图案的名称和图片
     */
    private void enrichCarts(List<Cart> carts) {
        if (carts == null || carts.isEmpty()) return;

        // 收集所有需要查询的ID
        List<Long> styleIds = carts.stream()
                .map(Cart::getStyleId)
                .filter(id -> id != null && id > 0)
                .distinct()
                .collect(Collectors.toList());
        List<Long> fabricIds = carts.stream()
                .map(Cart::getFabricId)
                .filter(id -> id != null && id > 0)
                .distinct()
                .collect(Collectors.toList());
        List<Long> patternIds = carts.stream()
                .map(Cart::getPatternId)
                .filter(id -> id != null && id > 0)
                .distinct()
                .collect(Collectors.toList());

        // 批量查询
        Map<Long, Style> styleMap = styleIds.isEmpty() ? Map.of() :
                styleService.listByIds(styleIds).stream()
                        .collect(Collectors.toMap(Style::getId, s -> s));
        Map<Long, Fabric> fabricMap = fabricIds.isEmpty() ? Map.of() :
                fabricService.listByIds(fabricIds).stream()
                        .collect(Collectors.toMap(Fabric::getId, f -> f));
        Map<Long, Pattern> patternMap = patternIds.isEmpty() ? Map.of() :
                patternService.listByIds(patternIds).stream()
                        .collect(Collectors.toMap(Pattern::getId, p -> p));

        // 填充每个购物车项
        for (Cart cart : carts) {
            if (cart.getStyleId() != null && cart.getStyleId() > 0) {
                Style style = styleMap.get(cart.getStyleId());
                if (style != null) {
                    cart.setStyleName(style.getName());
                    cart.setStyleImage(style.getImage());
                }
            }
            if (cart.getFabricId() != null && cart.getFabricId() > 0) {
                Fabric fabric = fabricMap.get(cart.getFabricId());
                if (fabric != null) {
                    cart.setFabricName(fabric.getName());
                    cart.setFabricColor(fabric.getColor());
                    cart.setFabricColorCode(fabric.getColorCode());
                }
            }
            if (cart.getPatternId() != null && cart.getPatternId() > 0) {
                Pattern pattern = patternMap.get(cart.getPatternId());
                if (pattern != null) {
                    cart.setPatternName(pattern.getName());
                    cart.setPatternImage(pattern.getImage());
                }
            }
        }
    }
}
