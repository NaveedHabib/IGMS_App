export class RegistrantsListViewModel {
    public status!: ResponseViewModel;
    public pagination!: PaginationViewModel;
    public data!: RegistrantViewModel[];
}

export class PaginationViewModel {
    public total_records!: number;
    public current_page!: number;
    public total_pages!: number;
}

export class RegistrantViewModel {
    public RegisterFormID!: number;

    public FirstName!: string;
    public LastName!: string;
    public Email!: string;
    public Company!: string;
    public JobTitle!: string;
    public Nationality!: string;
    public Source!: string;
    public Country!: string;
    public MobileNumber!: string;
    public GroupId!: string;
    public EventId!: string;
    public PackageId!: string;
    public PromoCodeId!: string;
    public QrCode!: string;
    public PromoCode!: string;
    public AmountToPay!: string;
    public Amount!: string;
    public AddsOnAmount!: string;
    public Discount!: string;
    public OrderReferenceNo!: string;
    public ProfilePicture!: string;
    public MyProfile!: string;
    public MyInterest!: string;
    public Linkedin!: string;
    public ByAmount!: boolean;
    public Paid!: boolean;
    public PaidPackage!: boolean;
    public ApprovalRequest!: boolean;
    public Approve?: boolean;
    public AccessPackage!: string;
    public BatchName!: string;
    public DigitalBadge!: boolean;
    public Active!: boolean;
    public PrintStatus!: boolean;
    public SubmissionStatus!: boolean;
    public PrintTime?: Date;
    public CreatedTime!: Date;
    public PaymentStatusUpdatedBy!: string;
    public PaymentReference!: string;
    public Attended!: boolean;
    public TotalDays!: string;
    public ImageApprove?: boolean;
    public PushedToPortal!: boolean;
    public IsCompleted!: boolean;
    public WelcomeKit!: boolean;
    public MatchingScore!: number;
    public WelcomeKitDate?: Date;
}

export class ResponseViewModel {
    public code!: number;
    public message!: string;
}

export class InterestSectorsViewModel {
    public sector!: string;
}
