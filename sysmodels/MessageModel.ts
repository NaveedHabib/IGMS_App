export class MessageModel {
    public ItemID!: number;
    public ChatId!: string;
    public SenderId!: string;
    public ReceiverId!: string;
    public Seen!: boolean;
    public Message!: string;
    public SentTime!: Date;
}
