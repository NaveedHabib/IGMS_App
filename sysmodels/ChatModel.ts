import { MessageModel } from "./MessageModel";

export class ChatModel {
    public ItemID!: number;
    public UniqueId!: string;
    public User1!: string;
    public User2!: string;
}

export class ChatResponseModel {
    public Chat!: ChatModel;
    public ChatItems!: Array<MessageModel>;
}
