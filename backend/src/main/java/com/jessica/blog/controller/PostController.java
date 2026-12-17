package com.jessica.blog.controller;

import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/posts")
public class PostController {
    @GetMapping
    public List<PostResponse> listPosts() {
        return List.of(
            new PostResponse(1L, "你好，世界", "这是我的第一篇博客，记录正在发生的思考与微小的灵感。", "生活", LocalDate.of(2026, 11, 1)),
            new PostResponse(2L, "在日常里寻找答案", "保持好奇，认真生活，把每一次出发都写成值得回看的故事。", "随笔", LocalDate.of(2026, 10, 24))
        );
    }

    public record PostResponse(Long id, String title, String summary, String category, LocalDate publishedAt) {}
}

