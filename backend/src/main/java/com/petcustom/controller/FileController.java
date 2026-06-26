package com.petcustom.controller;

import com.petcustom.common.R;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.servlet.http.HttpServletRequest;
import java.io.File;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Api(tags = "文件模块")
@RestController
@RequestMapping("/api/file")
public class FileController {

    @Value("${upload.path}")
    private String uploadPath;

    @Value("${upload.access-path}")
    private String accessPath;

    @ApiOperation("上传图片")
    @PostMapping("/upload")
    public R<Map<String, String>> upload(@RequestParam("file") MultipartFile file,
                                          HttpServletRequest request) {
        if (file.isEmpty()) {
            return R.error("文件为空");
        }

        String originalName = file.getOriginalFilename();
        String suffix = originalName != null ? originalName.substring(originalName.lastIndexOf(".")) : ".jpg";
        String newName = UUID.randomUUID().toString().replace("-", "") + suffix;

        File dir = new File(uploadPath);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        File dest = new File(dir, newName);
        try {
            file.transferTo(dest);
        } catch (IOException e) {
            e.printStackTrace();
            return R.error("上传失败");
        }

        // 根据请求来源生成正确的 URL：局域网来就是 IP，本机来就是 localhost
        String host = request.getHeader("Host");
        if (host == null || host.isEmpty()) {
            host = request.getServerName() + ":" + request.getServerPort();
        }
        String fileUrl = request.getScheme() + "://" + host + accessPath + newName;

        Map<String, String> result = new HashMap<>();
        result.put("url", fileUrl);
        result.put("name", newName);
        return R.ok("上传成功", result);
    }
}
