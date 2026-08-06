export class AgendaFiltersModel {
    public Days!: Array<AgendaDaysModel>;
    public Rooms!: Array<AgendaRoomsModel>;
    public SessionTypes!: Array<AgendaSessionTypesModel>;
    public AgendaTracks!: Array<AgendaTracksModel>;
}

export class AgendaDaysModel {
    public ItemID!: number;
    public Name!: string;
    public ArabicName!: string;
    public Date!: string;
    public EventId!: string;
    public Description!: string;
    public ArabicDescription!: string;
}

export class AgendaRoomsModel {
    public ItemID!: number;
    public Name!: string;
    public HallNo!: string;
    public EventId!: string;
}

export class AgendaSessionTypesModel {
    public ItemID!: number;
    public Name!: string;
    public EventId!: string;
}

export class AgendaTracksModel {
    public ItemID!: number;
    public Name!: string;
    public EventId!: string;
}


export class AgendaModel {
    public ItemID!: number;
    public SessionName!: string;
    public StartTime!: string;
    public EndTime!: string;
    public Date!: Date;
    public Description!: string;
    public RoomID!: number;
    public Room!: string;
    public SessionTypeID!: number;
    public SessionType!: string;
    public TrackID!: number;
    public Track!: string;
    public Speakers!: Array<AgendaSpeakerModel>;
}

export class AgendaSpeakerModel {
    public Id!: string;
    public RegisterFormId!: string;
    public Name!: string;
    public JobTitle!: string;
    public Organization!: string;
    public Image!: string;
    public Description!: string;
    public FacebookProfileURL!: string;
    public InstagramProfileURL!: string;
    public TwitterProfileURL!: string;
    public LinkedInProfileURL!: string;
}

export class SpeakerSessionsViewModel {
    public Day!: string;
    public DayId!: string;
    public Items!: Array<AgendaModel>;
}

export class MyBookMarkViewModel {
    public dayid!: string;
    public sessions!: Array<string>;
}

