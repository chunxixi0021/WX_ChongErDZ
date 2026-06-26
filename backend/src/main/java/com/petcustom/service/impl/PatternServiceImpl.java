package com.petcustom.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petcustom.entity.Pattern;
import com.petcustom.mapper.PatternMapper;
import com.petcustom.service.PatternService;
import org.springframework.stereotype.Service;

@Service
public class PatternServiceImpl extends ServiceImpl<PatternMapper, Pattern> implements PatternService {
}
