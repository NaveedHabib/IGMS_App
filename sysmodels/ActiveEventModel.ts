
export default class ActiveEventModel {
    public UniqueId!: string;
    public EventId!: string;
    public Name!: string;
    public Location!: string;
    public Time!: string;
    public Thumbnail!: string;
    public Logo!: string;
    public Banner!: string;
    public ExhibitorId!: string;
    public RegistrationLink!: string;
    public WebsiteLink!: string;
    public Pattern!: string;
    public PrimaryColor!: string;
    public PrimaryColorOpacity!: string;

    public Items!: Array<EventItemModel>;
}

export class EventItemModel {
    public Id!: number;
    public Name!: string;
    public footer!: boolean;
    public Icon!: string;
    public Link!: string;
    public iframe!: boolean;
    public external!: boolean;
}
