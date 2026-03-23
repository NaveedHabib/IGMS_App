import { MessageModel } from "./MessageModel";
import Registrant from "./Registrant";

export class myChatsModel {
    public user!: Registrant;
    public chat!: MessageModel;
    public unseen!: number;
}
