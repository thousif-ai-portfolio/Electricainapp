package com.electricianapp.backend.controller;

import com.electricianapp.backend.entity.Notification;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    /** Latest 20 notifications + unread count, for the navbar bell. */
    @GetMapping
    public Map<String, Object> myNotifications() {
        List<Notification> items = notificationService.listMine(currentUser.userId());
        long unread = notificationService.unreadCount(currentUser.userId());
        return Map.of("unread", unread, "items", items);
    }

    @PostMapping("/read-all")
    public Map<String, String> markAllRead() {
        notificationService.markAllRead(currentUser.userId());
        return Map.of("message", "ok");
    }
}
