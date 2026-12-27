package com.shms.service;

import com.shms.entity.Notification;
import com.shms.entity.User;
import com.shms.enums.NotificationType;
import com.shms.enums.Role;
import com.shms.repository.NotificationRepository;
import com.shms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional
    public void notifyUser(User user, String title, String message, NotificationType type, String refType, Long refId) {
        if (user == null) return;
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .referenceType(refType)
                .referenceId(refId)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifyAdmins(String title, String message, NotificationType type, String refType, Long refId) {
        userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ROLE_SUPER_ADMIN && Boolean.TRUE.equals(u.getActive()))
                .forEach(admin -> notifyUser(admin, title, message, type, refType, refId));
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findTop30ByUserIdOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> list = notificationRepository.findTop30ByUserIdOrderByCreatedAtDesc(userId);
        list.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(list);
    }
}
