import { Logo } from "./partnerModel";

export default class SpeakerAPIViewModel {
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
    public Portfolio!: string;
    public HighLevel!: boolean;
    public ItemOrder!: number;
    public Sessions!: string[];
}

export class WebsiteSpeakerViewModel {
    public Id!: string;
    public codename!: string;
    public Name!: string;
    public Email!: string;
    public Designation!: string;
    public Company!: string;
    public Image!: Logo;
    public Profile!: string;
    public Sessions!: string[];
}

