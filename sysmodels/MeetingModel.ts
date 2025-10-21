import { RegistrantViewModel } from "./AttendeesModel";

export class MyMeetingsViewModel {
    public Date!: string;
    public Meetings!: MeetingViewModel[];
}

export class MeetingViewModel {
    public Id!: string;
    public Date!: string;
    public StartTime!: string;
    public EndTime!: string;
    public Difference!: string;
    public Title!: string;
    public Location!: string;
    public Description!: string;
    public UserId!: string;
    public MeetingWith!: string;
    public Status!: string;
    public host!: RegistrantViewModel;
    public attendee!: RegistrantViewModel;
}
