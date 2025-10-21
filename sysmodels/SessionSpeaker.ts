import { WebsiteSpeakerViewModel } from "./SpeakerModel";

export class SpeakerPortalAPIViewModel {
    public ItemID!: string;
    public RegistrationID!: string;
    public FirstName!: string;
    public LastName!: string;
    public Email!: string;
    public Designation!: string;
    public Company!: string;
    public Image!: string;
    public Profile!: string;
    public Country!: string;
    public Nationality!: string;
    public Linkedin!: string;
    public Facebook!: string;
    public Instagram!: string;
    public HighLevel!: boolean;
    public ItemOrder!: number;
    public Sessions!: string[];
}

export class SpeakerPortalAPIResponse {
    public speaker!: SpeakerPortalAPIViewModel;
    public Date!: SessionDateAPIResponse[];
}

export class SpeakerWebsiteAPIResponse {
    public speaker!: WebsiteSpeakerViewModel;
    public Date!: SessionDateAPIResponse[];
}

export class SessionDateAPIResponse {
    public session_date!: string;
    public sessions!: SessionViewModel[];
}

export class MyBookmarksAPIResponse {
    public date!: string;
    public sessions!: SessionViewModel[];
}

export class SessionViewModel {
    public id!: string;
    public codename!: string;
    public bookmark!: boolean;
    public name!: string;
    public Date!: string;
    public in_partnership_with!: string;
    public content!: string;
    public location!: string;
    public time!: string;
    public start_time!: string;
    public end_time!: string;
    public room!: string;
    public portfolio!: string;
    public speakers!: SpeakerViewModel[];
}

export class SpeakerViewModel {
    public id!: string;
    public name!: string;
    public company!: string;
    public designation!: string;
    public profile!: string;
    public image!: ImageViewModel;
}

export class ImageViewModel {
    public name!: string;
    public type!: string;
    public description!: string;
    public url!: string;
}
