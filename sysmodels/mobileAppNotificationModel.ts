export class mobileAppNotificationModel {
    public ItemID!: number;
    public Title!: string;
    public RegisterFormId!: string;
    public EventId!: string;
    public Body!: string;
    public CreatedTime!: Date;
    public SeenTime!: Date | null;
    public SeenStatus!: boolean | null;
    public NotificationType!: string;
    public RedirectId!: string;
    public TimeAgo!: string;
}
