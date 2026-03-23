import AppVersionModel from "./AppVersionModel";

export default class ActiveEventModel {
    public UniqueId!: string;
    public EventId!: string;
    public Name!: string;
    public Slogan!: string;
    public Location!: string;
    public Time!: string;
    public Thumbnail!: string;
    public Logo!: string;
    public Banner!: string;
    public Background!: string;
    public ExhibitorId!: string;
    public RegistrationLink!: string;
    public WebsiteLink!: string;
    public Pattern!: string;
    public PrimaryColor!: string;
    public PrimaryColorOpacity!: string;
    public AboutText!: string;
    public AboutBackground!: string;
    public AboutImage!: string;
    public FeaturedSpeakersBackground!: string;
    public MatchmakingBackground!: string;
    public MatchmakingSubHeading!: string;
    public PageBackground!: string;
    public DetailPageBackground!: string;
    public PageShortBackground!: string;
    public TimeZoneId!: string;

    public Facebook!: string;
    public YouTube!: string;
    public Linkedin!: string;
    public Instagram!: string;
    public Twitter!: string;
    public TikTok!: string;
    public Whatsapp!: string;

    public PageBannerHeadingColor!: string;
    public AboutTextColor!: string;
    public MatchmakingHeadingColor!: string;
    public MatchmakingSubHeadingColor!: string;
    public DetailPageHeadingColor!: string;
    public DetailPageSubHeadingColor!: string;
    public FeaturedSpeakersHeadingColor!: string;

    public Items!: Array<EventItemModel>;
    public AppVersion!: AppVersionModel;
}

export class EventItemModel {
    public Id!: number;
    public Name!: string;
    public footer!: boolean;
    public Icon!: string;
    public IconActive!: string;
    public Link!: string;
    public HomeTabItemOrder!: number;
    public iframe!: boolean;
    public external!: boolean;
}
