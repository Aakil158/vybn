-- Add referral reward notification type
alter table public.notifications 
drop constraint if exists notifications_notification_type_check;

alter table public.notifications
add constraint notifications_notification_type_check 
check (notification_type in ('order', 'return', 'promotion', 'system', 'referral_reward', 'refund', 'wallet'));
