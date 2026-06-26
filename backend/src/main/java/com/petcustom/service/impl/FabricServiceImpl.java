package com.petcustom.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.Fabric;
import com.petcustom.mapper.FabricMapper;
import com.petcustom.service.FabricService;
import org.springframework.stereotype.Service;

@Service
public class FabricServiceImpl extends ServiceImpl<FabricMapper, Fabric> implements FabricService {
}
