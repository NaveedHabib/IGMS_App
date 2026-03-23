import ActiveEventModel from "./activeEventModel";
import { RegistrantViewModel } from "./AttendeesModel";

export default class loginModel {
    public id!: string;
    public email!: string;
    public event!: ActiveEventModel;
    public userdata!: RegistrantViewModel;
}
